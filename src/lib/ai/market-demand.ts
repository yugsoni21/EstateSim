import { z } from "zod";

import { createOpenAIClient } from "@/lib/ai/openai";
import { env, flags } from "@/lib/env";

export const marketDemandInputSchema = z.object({
  city: z.string().min(2),
  province: z.string().min(2),
  country: z.string().min(2),
  property_type: z.string().min(2),
  budget_min: z.number().nullable().optional(),
  budget_max: z.number().nullable().optional(),
  buyer_type: z.enum([
    "buyer",
    "renter",
    "investor",
    "first-time buyer",
    "family",
    "student",
    "luxury buyer",
  ]),
});

const neighbourhoodSchema = z.object({
  name: z.string(),
  demand_score: z.number().min(0).max(100),
  why_demand_is_high: z.string(),
  likely_buyer_personas: z.array(z.string()),
  popular_property_types: z.array(z.string()),
  price_range: z.string(),
  marketing_angle: z.string(),
});

const personaSchema = z.object({
  persona_name: z.string(),
  age_range: z.string(),
  income_range: z.string(),
  goals: z.array(z.string()),
  concerns: z.array(z.string()),
  what_they_search_for: z.array(z.string()),
  best_marketing_channels: z.array(z.string()),
  messaging_angle: z.string(),
});

export const marketDemandOutputSchema = z.object({
  city_summary: z.string(),
  demand_score: z.number().min(0).max(100),
  top_neighbourhoods: z.array(neighbourhoodSchema),
  buyer_personas: z.array(personaSchema),
  property_type_demand: z.array(
    z.object({
      label: z.string(),
      demand_score: z.number().min(0).max(100),
      insight: z.string(),
    })
  ),
  price_range_demand: z.array(
    z.object({
      label: z.string(),
      demand_score: z.number().min(0).max(100),
      insight: z.string(),
    })
  ),
  search_trends: z.array(z.string()),
  rental_demand: z.string(),
  investor_demand: z.string(),
  recommendations_for_realtor: z.array(z.string()),
  sources: z.array(
    z.object({
      title: z.string(),
      url: z.string(),
    })
  ),
});

export type MarketDemandInput = z.infer<typeof marketDemandInputSchema>;
export type MarketDemandOutput = z.infer<typeof marketDemandOutputSchema>;

function sourceDefaults(country: string, city: string) {
  return [
    { title: `${city} market trends on Realtor.ca`, url: "https://www.realtor.ca/" },
    { title: "CMHC housing market reports", url: "https://www.cmhc-schl.gc.ca/" },
    { title: "Rentals.ca market trends", url: "https://rentals.ca/national-rent-report" },
    {
      title: country.toLowerCase() === "canada" ? "Statistics Canada housing indicators" : "Local housing data overview",
      url:
        country.toLowerCase() === "canada"
          ? "https://www.statcan.gc.ca/"
          : "https://trends.google.com/",
    },
  ];
}

export function mockMarketDemandIntelligence(
  input: MarketDemandInput
): MarketDemandOutput {
  const budget = input.budget_max
    ? `$${input.budget_min?.toLocaleString() ?? 0}-$${input.budget_max.toLocaleString()}`
    : "the active mid-market band";

  return {
    city_summary: `AI-estimated demand in ${input.city}, ${input.province} is strongest in neighbourhoods that pair lifestyle convenience with resilient value. Search behavior suggests active interest from ${input.buyer_type} segments looking for ${input.property_type.toLowerCase()} options in ${budget}, with steady pull from renters, families, and value-focused investors.`,
    demand_score: 82,
    top_neighbourhoods: [
      {
        name: "Downtown Core",
        demand_score: 89,
        why_demand_is_high:
          "AI-estimated demand is elevated due to transit access, employment proximity, and strong renter-to-buyer crossover demand.",
        likely_buyer_personas: ["Young professionals", "Investors", "Luxury downsizers"],
        popular_property_types: ["Condos", "Lofts", "High-rise rentals"],
        price_range: budget,
        marketing_angle:
          "Lead with convenience, low-friction lifestyle, and future-proof value in a highly searched area.",
      },
      {
        name: "University District",
        demand_score: 84,
        why_demand_is_high:
          "Student and faculty demand, plus investor interest, supports strong search intent and rental resilience.",
        likely_buyer_personas: ["Students", "Parents buying for children", "Small investors"],
        popular_property_types: ["Studios", "1-bed condos", "Shared rentals"],
        price_range: "$450,000-$850,000",
        marketing_angle:
          "Position around rental flexibility, campus access, and dependable occupancy demand.",
      },
      {
        name: "Family Growth Belt",
        demand_score: 80,
        why_demand_is_high:
          "Schools, parks, and larger floor plans attract families seeking stable long-term fit.",
        likely_buyer_personas: ["Families", "First-time move-up buyers"],
        popular_property_types: ["Townhomes", "Detached homes", "3-bed condos"],
        price_range: "$850,000-$1.6M",
        marketing_angle:
          "Use school-zone, space, and community storytelling to convert family search traffic.",
      },
    ],
    buyer_personas: [
      {
        persona_name: "Urban Value Seeker",
        age_range: "28-38",
        income_range: "$110k-$180k household",
        goals: ["Minimize commute friction", "Buy in a walkable location", "Lock in long-term value"],
        concerns: ["Monthly carrying cost", "Overpaying", "Small layouts"],
        what_they_search_for: ["walkable condo", "near transit", "modern finishes", "low maintenance"],
        best_marketing_channels: ["Instagram Reels", "Google Search", "YouTube Shorts"],
        messaging_angle:
          "Focus on convenience, clean finishes, and why the area remains one of the city’s most searched locations.",
      },
      {
        persona_name: "Family Expansion Buyer",
        age_range: "34-46",
        income_range: "$160k-$260k household",
        goals: ["More bedrooms", "School access", "Safe neighbourhood feel"],
        concerns: ["Renovation costs", "Resale risk", "Distance to work"],
        what_they_search_for: ["best family neighbourhoods", "good schools", "3 bedroom home"],
        best_marketing_channels: ["Facebook", "Email", "Instagram carousel"],
        messaging_angle:
          "Show how the listing reduces stress for growing households and delivers practical daily-life value.",
      },
      {
        persona_name: "Yield-Minded Investor",
        age_range: "32-55",
        income_range: "$180k+ or portfolio buyer",
        goals: ["Rental resilience", "Stable tenant demand", "Neighbourhood upside"],
        concerns: ["Vacancy risk", "Cash flow pressure", "Oversupplied submarkets"],
        what_they_search_for: ["rental demand", "investor-friendly neighbourhoods", "student rental demand"],
        best_marketing_channels: ["LinkedIn", "Email", "Google Search"],
        messaging_angle:
          "Frame the asset around consistent demand drivers and neighbourhood durability instead of hype.",
      },
    ],
    property_type_demand: [
      {
        label: "Condos",
        demand_score: 86,
        insight: "Most active online interest comes from convenience-focused buyers and renters.",
      },
      {
        label: "Townhomes",
        demand_score: 79,
        insight: "Strong move-up buyer demand where families want more space without full detached pricing.",
      },
      {
        label: "Detached Homes",
        demand_score: 74,
        insight: "Selective but committed demand, especially near schools and employment nodes.",
      },
    ],
    price_range_demand: [
      {
        label: "$500k-$800k",
        demand_score: 88,
        insight: "Most visible search activity sits in attainable urban ownership bands.",
      },
      {
        label: "$800k-$1.2M",
        demand_score: 81,
        insight: "Healthy family and move-up demand where lifestyle value is clear.",
      },
      {
        label: "$1.2M+",
        demand_score: 69,
        insight: "Luxury demand is active but more selective and presentation-sensitive.",
      },
    ],
    search_trends: [
      `AI-estimated search activity in ${input.city} is clustering around transit-friendly neighbourhoods and flexible floor plans.`,
      "Move-in-ready listings are outperforming renovation-heavy inventory in click-through appeal.",
      "Search behavior suggests stronger response to lifestyle-led headlines than generic feature lists.",
    ],
    rental_demand:
      "AI-estimated rental demand remains elevated in employment and university-linked neighbourhoods, especially for smaller, turnkey units.",
    investor_demand:
      "Investor activity appears strongest where rental resilience, infrastructure growth, or student demand supports occupancy confidence.",
    recommendations_for_realtor: [
      "Lead listing creative with neighbourhood proof points, not just interior features.",
      "Match the ad angle to the highest-intent persona instead of trying to speak to everyone.",
      "For investor or renter-led markets, emphasize occupancy drivers, transit, and durability of demand.",
      "Use short-form video hooks that compare value, convenience, or neighbourhood momentum.",
    ],
    sources: sourceDefaults(input.country, input.city),
  };
}

async function tavilyMarketDemand(
  input: MarketDemandInput
): Promise<MarketDemandOutput | null> {
  if (!flags.hasTavily) return null;

  const query = [
    `${input.city} ${input.province} housing demand by neighbourhood`,
    `${input.city} search trends homes rentals ${input.property_type}`,
    `${input.city} investor demand rental demand`,
    `${input.city} family student luxury buyer demand`,
    `${input.city} local economy university employment housing demand`,
  ].join(", ");

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      api_key: env.TAVILY_API_KEY,
      query,
      search_depth: "advanced",
      max_results: 8,
      include_answer: true,
    }),
  });

  if (!response.ok) return null;
  const data = await response.json();
  const snippets = (data.results ?? [])
    .map((item: any) => ({
      title: item.title ?? "Source",
      url: item.url ?? "",
      content: item.content ?? "",
    }))
    .filter((item: any) => item.url);

  const client = createOpenAIClient();
  if (!client) {
    return {
      ...mockMarketDemandIntelligence(input),
      sources: snippets.map((item: any) => ({ title: item.title, url: item.url })),
    };
  }

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.35,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You build real estate demand intelligence. Never claim exact search volume unless sourced. Clearly frame insights as AI-estimated when inference is required. Return only valid JSON.",
      },
      {
        role: "user",
        content:
          `Return JSON with keys city_summary, demand_score, top_neighbourhoods, buyer_personas, property_type_demand, price_range_demand, search_trends, rental_demand, investor_demand, recommendations_for_realtor.\n\n` +
          `Input:\n${JSON.stringify(input, null, 2)}\n\n` +
          `Research:\n${JSON.stringify(snippets, null, 2)}`,
      },
    ],
  });

  const parsed = marketDemandOutputSchema
    .omit({ sources: true })
    .safeParse(JSON.parse(completion.choices[0]?.message?.content ?? "{}"));

  if (!parsed.success) return null;

  return {
    ...parsed.data,
    sources: snippets.map((item: any) => ({ title: item.title, url: item.url })),
  };
}

async function perplexityMarketDemand(
  input: MarketDemandInput
): Promise<MarketDemandOutput | null> {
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
            "You create premium real estate demand intelligence dashboards. Do not invent exact search volume. Mark inferred insights as AI-estimated. Return only JSON.",
        },
        {
          role: "user",
          content:
            `Research demand in ${input.city}, ${input.province}, ${input.country}. ` +
            `Focus on neighbourhood demand, property type demand, price-band demand, buyer/renter/investor signals, and local economic drivers. ` +
            `Return JSON with keys city_summary, demand_score, top_neighbourhoods, buyer_personas, property_type_demand, price_range_demand, search_trends, rental_demand, investor_demand, recommendations_for_realtor, sources.\n\n` +
            `Input:\n${JSON.stringify(input, null, 2)}`,
        },
      ],
    }),
  });

  if (!response.ok) return null;
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content ?? "{}";
  const parsed = marketDemandOutputSchema.safeParse(JSON.parse(text));
  return parsed.success ? parsed.data : null;
}

export async function getMarketDemandIntelligence(
  input: MarketDemandInput
): Promise<MarketDemandOutput> {
  const validated = marketDemandInputSchema.parse(input);

  try {
    const tavily = await tavilyMarketDemand(validated);
    if (tavily) return tavily;
  } catch {
    // fallback below
  }

  try {
    const perplexity = await perplexityMarketDemand(validated);
    if (perplexity) return perplexity;
  } catch {
    // fallback below
  }

  return mockMarketDemandIntelligence(validated);
}

