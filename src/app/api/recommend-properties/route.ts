import { NextResponse } from "next/server";
import { z } from "zod";

import { createOpenAIClient } from "@/lib/ai/openai";
import { flags } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const buyerSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  budget_min: z.number().nullable().optional(),
  budget_max: z.number().nullable().optional(),
  preferred_city: z.string().nullable().optional(),
  bedrooms: z.number().nullable().optional(),
  bathrooms: z.number().nullable().optional(),
  property_type: z.string().nullable().optional(),
  lifestyle_preferences: z.string().nullable().optional(),
});

const propertySchema = z.object({
  id: z.string(),
  title: z.string(),
  city: z.string().nullable().optional(),
  province: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  bedrooms: z.number().nullable().optional(),
  bathrooms: z.number().nullable().optional(),
  property_type: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
});

const schema = z.object({
  buyer_profile: buyerSchema,
  properties: z.array(propertySchema).optional(),
});

function scoreMatch(buyer: z.infer<typeof buyerSchema>, p: z.infer<typeof propertySchema>) {
  let score = 20;

  const price = p.price ?? null;
  const min = buyer.budget_min ?? null;
  const max = buyer.budget_max ?? null;

  if (price == null) score += 5;
  if (price != null && min != null && price >= min) score += 10;
  if (price != null && max != null && price <= max) score += 20;
  if (price != null && min != null && max != null && price >= min && price <= max) score += 15;

  if (buyer.preferred_city && p.city && buyer.preferred_city.toLowerCase() === p.city.toLowerCase()) {
    score += 20;
  }
  if (buyer.bedrooms != null && (p.bedrooms ?? 0) >= buyer.bedrooms) score += 12;
  if (buyer.bathrooms != null && (p.bathrooms ?? 0) >= buyer.bathrooms) score += 8;
  if (buyer.property_type && p.property_type) {
    const a = buyer.property_type.toLowerCase();
    const b = p.property_type.toLowerCase();
    if (a === b || b.includes(a) || a.includes(b)) score += 10;
  }
  if (buyer.lifestyle_preferences) score += 5;

  return Math.max(0, Math.min(100, score));
}

function fallbackExplanation(buyer: z.infer<typeof buyerSchema>, p: z.infer<typeof propertySchema>, score: number) {
  const bits: string[] = [];
  if (buyer.preferred_city && p.city && buyer.preferred_city.toLowerCase() === p.city.toLowerCase()) {
    bits.push(`in your preferred city (${p.city})`);
  }
  if (buyer.bedrooms != null && (p.bedrooms ?? 0) >= buyer.bedrooms) {
    bits.push(`${p.bedrooms} bedrooms`);
  }
  if (buyer.bathrooms != null && (p.bathrooms ?? 0) >= buyer.bathrooms) {
    bits.push(`${p.bathrooms} bathrooms`);
  }
  if (buyer.property_type && p.property_type) {
    bits.push(`property type match (${p.property_type})`);
  }
  if (p.price != null && buyer.budget_max != null) {
    bits.push(`priced within budget at $${p.price.toLocaleString()}`);
  }
  const why = bits.length ? bits.join(", ") : "solid overall fit for your constraints";
  return `From a buyer-fit perspective, this home stands out because it is ${why}. I’d position it as one of the strongest options for your criteria, with a match score of ${score}/100.`;
}

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const buyer = body.buyer_profile;

    let properties: z.infer<typeof propertySchema>[] = [];

    if (flags.hasSupabase) {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return new NextResponse("Unauthorized", { status: 401 });
      }

      const { data, error } = await supabase
        .from("properties")
        .select("id,title,city,province,country,price,bedrooms,bathrooms,property_type,description")
        .order("created_at", { ascending: false });
      if (error) throw error;
      properties = (data ?? []) as any;
    } else {
      properties = (body.properties ?? []) as any;
    }

    // Basic filtering before scoring.
    const filtered = properties.filter((p) => {
      const price = p.price ?? null;
      if (buyer.budget_min != null && price != null && price < buyer.budget_min) return false;
      if (buyer.budget_max != null && price != null && price > buyer.budget_max) return false;
      if (buyer.preferred_city && p.city && buyer.preferred_city.toLowerCase() !== p.city.toLowerCase()) {
        // keep non-matching cities but lightly filtered: only if buyer strongly specifies city
        // We treat preferred city as a strong preference, so we filter out mismatches.
        return false;
      }
      return true;
    });

    const scored = filtered
      .map((p) => ({ property: p, match_score: scoreMatch(buyer, p) }))
      .sort((a, b) => b.match_score - a.match_score)
      .slice(0, 5);

    const openai = createOpenAIClient();
    let explanations: Record<string, string> = {};

    if (openai && scored.length) {
      try {
        const prompt =
          `You are a professional luxury realtor speaking directly to a buyer. For each property, explain in 2-3 sentences why it is a strong match. ` +
          `Sound polished, consultative, and specific, like an agent guiding a serious client through their best options. Avoid generic AI language. ` +
          `Return STRICT JSON mapping property_id -> explanation.\n\n` +
          `Buyer profile:\n${JSON.stringify(buyer, null, 2)}\n\n` +
          `Properties:\n${JSON.stringify(scored.map((s) => s.property), null, 2)}`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          temperature: 0.5,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "Return only valid JSON." },
            { role: "user", content: prompt },
          ],
        });

        const text = completion.choices[0]?.message?.content ?? "{}";
        const parsed = z.record(z.string()).safeParse(JSON.parse(text));
        if (parsed.success) explanations = parsed.data;
      } catch {
        // fallback below
      }
    }

    const recommendations = scored.map((s) => {
      const explanation =
        explanations[s.property.id] ??
        fallbackExplanation(buyer, s.property, s.match_score);
      return {
        buyer_profile_id: buyer.id ?? null,
        property_id: s.property.id,
        match_score: s.match_score,
        explanation,
        property: s.property,
      };
    });

    // Persist recommendations when possible.
    if (flags.hasSupabase && buyer.id && recommendations.length) {
      try {
        const supabase = await createSupabaseServerClient();
        await supabase.from("recommendations").insert(
          recommendations.map((r) => ({
            buyer_profile_id: buyer.id!,
            property_id: r.property_id,
            match_score: r.match_score,
            explanation: r.explanation,
          }))
        );
      } catch {
        // Non-fatal; still return results.
      }
    }

    return NextResponse.json({ recommendations });
  } catch (e: any) {
    return new NextResponse(e?.message ?? "Bad Request", { status: 400 });
  }
}

