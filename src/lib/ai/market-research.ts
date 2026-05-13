import { z } from "zod";

import { env, flags } from "@/lib/env";
import { createOpenAIClient } from "@/lib/ai/openai";

export const marketResearchInputSchema = z.object({
  city: z.string().nullable().optional(),
  province: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  neighbourhood: z.string().nullable().optional(),
  property_type: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  bedrooms: z.number().nullable().optional(),
  bathrooms: z.number().nullable().optional(),
  description: z.string().nullable().optional(),
});

export const marketResearchOutputSchema = z.object({
  market_summary: z.string(),
  local_trends: z.array(z.string()),
  buyer_pain_points: z.array(z.string()),
  viral_content_angles: z.array(z.string()),
  investment_angle: z.string(),
  social_media_hooks: z.array(z.string()),
  recommended_positioning: z.string(),
  sources: z.array(
    z.object({
      title: z.string(),
      url: z.string(),
    })
  ),
});

export type MarketResearchInput = z.infer<typeof marketResearchInputSchema>;
export type MarketResearchOutput = z.infer<typeof marketResearchOutputSchema>;

function locationLabel(input: MarketResearchInput) {
  return [input.neighbourhood, input.city, input.province, input.country]
    .filter(Boolean)
    .join(", ");
}

export function mockMarketResearch(
  input: MarketResearchInput
): MarketResearchOutput {
  const location = locationLabel(input) || "this market";
  const priceLabel = input.price
    ? `$${input.price.toLocaleString()}`
    : "this price point";
  const propertyType = input.property_type || "property";

  return {
    market_summary: `In ${location}, buyers are responding best to listings that feel move-in ready, clearly justify value at ${priceLabel}, and connect the property to lifestyle outcomes rather than generic square-footage claims.`,
    local_trends: [
      `Buyers in ${location} are closely comparing monthly carrying costs and perceived long-term value before booking showings.`,
      `Lifestyle-led demand is outperforming generic listing copy, especially for ${propertyType.toLowerCase()} inventory.`,
      `Walkability, turnkey finishes, flexible work-from-home space, and low-friction move-in readiness remain strong conversion drivers.`,
    ],
    buyer_pain_points: [
      "Fear of overpaying in a rate-sensitive environment",
      "Concern that finishes and layout will feel dated in person",
      "Need for clear justification around lifestyle, resale, or rental value",
    ],
    viral_content_angles: [
      `“What ${priceLabel} buys you in ${location} right now”`,
      "Rate-sensitive buyer framing: value, quality, and long-term confidence",
      "Lifestyle-first storytelling that shows how the buyer will actually live in the home",
    ],
    investment_angle: `Position this listing around durable value: quality finish level, livability, relative scarcity, and how the asset compares with competing inventory in ${location}.`,
    social_media_hooks: [
      `Would you choose this ${propertyType.toLowerCase()} over other listings at ${priceLabel}?`,
      `The reason buyers are stopping on this listing in ${location}...`,
      `If you're waiting for the “right” home in ${location}, this is the angle to watch.`,
    ],
    recommended_positioning: `Position the home as a timely, market-aware opportunity in ${location}: strong lifestyle value, polished presentation, and a buyer story that reduces hesitation in the current market.`,
    sources: [
      { title: `${location} housing trend overview`, url: "https://www.realtor.com/" },
      { title: "Mortgage rate watch and buyer sentiment", url: "https://www.bankrate.com/mortgages/mortgage-rates/" },
      { title: "Real estate social media trend examples", url: "https://www.instagram.com/" },
    ],
  };
}

async function tavilyResearch(
  input: MarketResearchInput
): Promise<MarketResearchOutput | null> {
  if (!flags.hasTavily) return null;

  const location = locationLabel(input);
  const query = [
    `${input.city ?? ""} real estate trends`,
    `${input.neighbourhood ?? ""} buyer concerns`,
    `${input.city ?? ""} mortgage rate conversation`,
    `${input.city ?? ""} lifestyle trends`,
    `${input.city ?? ""} rental demand`,
  ]
    .filter(Boolean)
    .join(", ");

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      api_key: env.TAVILY_API_KEY,
      query,
      search_depth: "advanced",
      max_results: 6,
      include_answer: true,
    }),
  });

  if (!response.ok) return null;
  const data = await response.json();

  const rawContext = (data.results ?? [])
    .map((result: any) => ({
      title: result.title ?? "Source",
      url: result.url ?? "",
      content: result.content ?? "",
    }))
    .filter((x: any) => x.url);

  const client = createOpenAIClient();
  if (!client) {
    return {
      ...mockMarketResearch(input),
      sources: rawContext.map((x: any) => ({ title: x.title, url: x.url })),
    };
  }

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You analyze live market research for real estate marketers. Return only valid JSON.",
      },
      {
        role: "user",
        content:
          `Analyze this property context and current market research for ${location}. ` +
          `Return JSON with keys: market_summary, local_trends, buyer_pain_points, viral_content_angles, investment_angle, social_media_hooks, recommended_positioning.\n\n` +
          `Property context:\n${JSON.stringify(input, null, 2)}\n\n` +
          `Research snippets:\n${JSON.stringify(rawContext, null, 2)}`,
      },
    ],
  });

  const parsed = marketResearchOutputSchema
    .omit({ sources: true })
    .safeParse(JSON.parse(completion.choices[0]?.message?.content ?? "{}"));

  if (!parsed.success) return null;

  return {
    ...parsed.data,
    sources: rawContext.map((x: any) => ({ title: x.title, url: x.url })),
  };
}

async function perplexityResearch(
  input: MarketResearchInput
): Promise<MarketResearchOutput | null> {
  if (!flags.hasPerplexity) return null;

  const response = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.PERPLEXITY_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "sonar",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a real estate market research analyst. Return only JSON.",
        },
        {
          role: "user",
          content:
            `Research the latest real estate market context for this listing and return JSON with keys: ` +
            `market_summary, local_trends, buyer_pain_points, viral_content_angles, investment_angle, social_media_hooks, recommended_positioning, sources.\n\n` +
            `Listing:\n${JSON.stringify(input, null, 2)}`,
        },
      ],
    }),
  });

  if (!response.ok) return null;
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content ?? "{}";
  const parsed = marketResearchOutputSchema.safeParse(JSON.parse(text));
  return parsed.success ? parsed.data : null;
}

export async function researchMarketTrends(
  input: MarketResearchInput
): Promise<MarketResearchOutput> {
  const validated = marketResearchInputSchema.parse(input);

  try {
    const tavily = await tavilyResearch(validated);
    if (tavily) return tavily;
  } catch {
    // fallback below
  }

  try {
    const perplexity = await perplexityResearch(validated);
    if (perplexity) return perplexity;
  } catch {
    // fallback below
  }

  return mockMarketResearch(validated);
}

