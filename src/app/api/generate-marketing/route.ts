import { NextResponse } from "next/server";
import { z } from "zod";

import { researchMarketTrends } from "@/lib/ai/market-research";
import { createOpenAIClient } from "@/lib/ai/openai";
import { mockMarketingPack } from "@/lib/ai/mock";

const marketingFields = [
  "strategy_brief",
  "instagram_caption",
  "instagram_reel_script",
  "tiktok_script",
  "youtube_shorts_script",
  "youtube_walkthrough_script",
  "facebook_ad",
  "google_ad_copy",
  "email_campaign",
  "linkedin_post",
  "open_house_invite",
  "buyer_targeting_notes",
  "content_calendar_7_days",
] as const;

const sourceSchema = z.object({
  title: z.string(),
  url: z.string(),
});

const schema = z.object({
  property: z.object({
    title: z.string(),
    address: z.string().nullable().optional(),
    city: z.string().nullable().optional(),
    province: z.string().nullable().optional(),
    country: z.string().nullable().optional(),
    price: z.number().nullable().optional(),
    bedrooms: z.number().nullable().optional(),
    bathrooms: z.number().nullable().optional(),
    square_feet: z.number().nullable().optional(),
    property_type: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
  }),
  regenerate_field: z.enum(marketingFields).optional(),
});

const responseSchema = z.object({
  strategy_brief: z.string(),
  instagram_caption: z.string(),
  instagram_reel_script: z.string(),
  tiktok_script: z.string(),
  youtube_shorts_script: z.string(),
  youtube_walkthrough_script: z.string(),
  facebook_ad: z.string(),
  google_ad_copy: z.string(),
  email_campaign: z.string(),
  linkedin_post: z.string(),
  open_house_invite: z.string(),
  buyer_targeting_notes: z.string(),
  content_calendar_7_days: z.string(),
  sources: z.array(sourceSchema),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const property = body.property;
    const regenerateField = body.regenerate_field;
    const research = await researchMarketTrends({
      city: property.city,
      province: property.province,
      country: property.country,
      neighbourhood: property.address ?? null,
      property_type: property.property_type,
      price: property.price,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      description: property.description,
    });

    const client = createOpenAIClient();
    if (!client) {
      const mock = mockMarketingPack({
        title: property.title,
        city: property.city,
        price: property.price ?? null,
        research,
      });
      return NextResponse.json(
        regenerateField ? { [regenerateField]: mock[regenerateField], sources: research.sources } : mock
      );
    }

    const prompt =
      `You are an elite real estate marketing strategist with live market awareness. Before creating content, analyze the latest real estate trends, buyer concerns, local lifestyle signals, mortgage/rate conversations, and viral social media angles for this market. Create content that feels timely, relevant, and designed to generate buyer leads.\n\n` +
      `Never generate generic real estate copy. Every output must reference current market context. Every listing must have a unique angle. Content should feel like it was created by a top-performing realtor marketing team.\n\n` +
      `Requirements:\n` +
      `- instagram_caption: include tasteful emojis, vivid property highlights, and a strong CTA.\n` +
      `- instagram_reel_script: short scene-by-scene shot list with on-screen direction and ending CTA.\n` +
      `- tiktok_script: trend-aware, fast-paced short-form video script.\n` +
      `- youtube_shorts_script: concise, hook-led short-form video script.\n` +
      `- youtube_walkthrough_script: a walkthrough script with intro, flow, key highlights, market-aware positioning, and CTA.\n` +
      `- facebook_ad: format as HEADLINE, BODY, CTA.\n` +
      `- google_ad_copy: include headlines and descriptions.\n` +
      `- email_campaign: format as SUBJECT LINE then BODY.\n` +
      `- linkedin_post: professional thought-leadership style listing post.\n` +
      `- open_house_invite: polished invite copy.\n` +
      `- buyer_targeting_notes: explain why the angle works and the buyer psychology behind it.\n` +
      `- content_calendar_7_days: create a 7-day posting plan with platform + angle.\n` +
      `- strategy_brief: summarize the winning positioning, current market hooks, and lead-generation angle.\n\n` +
      `${regenerateField ? `Only regenerate this field: ${regenerateField}. Still return valid JSON with that key only.\n\n` : ""}` +
      `Return STRICT JSON.${regenerateField ? "" : " Use these keys: strategy_brief, instagram_caption, instagram_reel_script, tiktok_script, youtube_shorts_script, youtube_walkthrough_script, facebook_ad, google_ad_copy, email_campaign, linkedin_post, open_house_invite, buyer_targeting_notes, content_calendar_7_days."}\n\n` +
      `Property:\n` +
      `${JSON.stringify(property, null, 2)}\n\n` +
      `Live Market Research:\n${JSON.stringify(research, null, 2)}`;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Return only valid JSON." },
        { role: "user", content: prompt },
      ],
    });

    const text = completion.choices[0]?.message?.content ?? "{}";
    const json = JSON.parse(text);
    const parsed = regenerateField
      ? z.object({ [regenerateField]: z.string() }).safeParse(json)
      : responseSchema.safeParse(json);
    if (!parsed.success) {
      const mock = mockMarketingPack({
        title: property.title,
        city: property.city,
        price: property.price ?? null,
        research,
      });
      return NextResponse.json(
        regenerateField
          ? { [regenerateField]: mock[regenerateField], sources: research.sources }
          : mock
      );
    }

    return NextResponse.json(
      regenerateField
        ? { ...parsed.data, sources: research.sources }
        : { ...parsed.data, sources: research.sources }
    );
  } catch (e: any) {
    return new NextResponse(e?.message ?? "Bad Request", { status: 400 });
  }
}

