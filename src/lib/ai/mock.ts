import type { MarketResearchOutput } from "@/lib/ai/market-research";

export function mockMarketingPack(params: {
  title: string;
  city?: string | null;
  price?: number | null;
  research?: MarketResearchOutput;
}) {
  const place = params.city ? ` in ${params.city}` : "";
  const price = params.price ? ` priced at $${params.price.toLocaleString()}` : "";
  const headline = `${params.title}${place}${price}`.trim();
  const researchLine =
    params.research?.market_summary ??
    `Buyers in ${params.city ?? "this market"} are responding to value, quality, and lifestyle-led positioning.`;

  return {
    strategy_brief:
      `Position ${params.title} around current buyer sensitivity to value and lifestyle. ` +
      `Lead with the strongest market-aware angle: ${researchLine} ` +
      `Use urgency lightly, but focus on why this listing feels timely in the current market.`,
    instagram_caption:
      `✨ Just Listed${place} ✨\n\n` +
      `${headline}\n\n` +
      `${researchLine}\n\n` +
      `📩 DM “TOUR” for pricing, private showing availability, and the full feature sheet.\n` +
      `#LuxuryRealEstate #JustListed #DreamHome #RealtorLife`,
    instagram_reel_script:
      `Scene 1 (0-3s): Cinematic exterior or skyline opener. On-screen text: “A standout new listing${place}.”\n` +
      `Scene 2 (3-7s): Walk into the main living area. Focus on light, volume, and finishes.\n` +
      `Scene 3 (7-11s): Show the kitchen details, premium materials, and layout flow.\n` +
      `Scene 4 (11-15s): Capture the primary suite or best lifestyle feature.\n` +
      `Scene 5 (15-20s): End on the strongest visual and say: “DM me ‘TOUR’ for full details and a private showing.”`,
    tiktok_script:
      `Hook: “Here’s why buyers are stopping on this listing${place}.”\n` +
      `Beat 1: Show the strongest visual.\nBeat 2: Call out one lifestyle or value angle tied to current market demand.\n` +
      `Beat 3: End with “DM me TOUR for the full package.”`,
    youtube_shorts_script:
      `In today’s market, buyers want quality, confidence, and lifestyle. ${params.title} delivers all three${place}. If you want the private tour details, message now.`,
    youtube_walkthrough_script:
      `INTRO\nWelcome to ${headline}. In this market, buyers are rewarding listings that feel polished, practical, and clearly worth the price point.\n\n` +
      `WALKTHROUGH FLOW\nStart at the entry, transition into the main living space, then move into the kitchen, primary suite, secondary bedrooms, baths, and any standout outdoor or amenity spaces.\n\n` +
      `KEY TALKING POINTS\nUse the current market context to explain why this home stands out right now, then connect layout, finish quality, and location to the ideal buyer.\n\n` +
      `CLOSE\nIf you'd like the brochure, pricing details, or private tour times, reach out directly and I’ll send everything over.`,
    facebook_ad:
      `HEADLINE: Now Available${place} - ${params.title}\n\n` +
      `BODY: A refined listing offering standout design, strong lifestyle appeal, and a market-aware value story. ${researchLine}\n\n` +
      `CTA: Click Learn More to request the full feature sheet or book a private showing.`,
    google_ad_copy:
      `HEADLINES:\n- Luxury Home${place}\n- Tour ${params.title}\n- Market-Aware Listing Opportunity\n\n` +
      `DESCRIPTIONS:\n- Explore a standout listing with strong buyer appeal in today’s market.\n- Request the brochure, pricing, and showing availability today.`,
    email_campaign:
      `SUBJECT LINE: Just Listed${place} - ${params.title}\n\n` +
      `BODY:\nHi {{FirstName}},\n\n` +
      `I wanted to share a new listing that just came to market: ${headline}.\n\n` +
      `This property stands out for its design, functionality, and overall lifestyle appeal. If you'd like, I can send over the full feature sheet, current pricing details, and available showing times.\n\n` +
      `Reply to this email and I’ll send everything across.\n\n` +
      `Best,\n{{AgentName}}`,
    linkedin_post:
      `In today’s market, the listings that win attention are the ones that combine strong presentation with clear buyer relevance. ${params.title}${place} is a great example of that approach, with a value story tied to current demand, lifestyle, and quality.`,
    open_house_invite:
      `You’re invited to experience ${params.title}${place} in person. Join us for an upcoming open house to explore the layout, finishes, and market opportunity behind this listing. RSVP for full details.`,
    buyer_targeting_notes:
      `Target buyers who are comparing carefully, want confidence around value, and respond to lifestyle-led positioning. The angle works because it reduces hesitation and frames the listing as timely rather than generic.`,
    content_calendar_7_days:
      `Day 1: Instagram Reel - strongest visual hook\n` +
      `Day 2: Instagram carousel - top 5 features\n` +
      `Day 3: LinkedIn post - market-aware positioning\n` +
      `Day 4: TikTok - “what this price buys you” angle\n` +
      `Day 5: Email campaign to buyer list\n` +
      `Day 6: Facebook ad push\n` +
      `Day 7: Open house invite + reminder`,
    sources:
      params.research?.sources ?? [
        { title: "Market trend overview", url: "https://www.realtor.com/" },
        { title: "Mortgage sentiment", url: "https://www.bankrate.com/mortgages/mortgage-rates/" },
      ],
  };
}

export function mockStagedImage(style: string) {
  const map: Record<string, string> = {
    "Modern Luxury":
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=80",
    "Warm Luxury":
      "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=1400&q=80",
    "Minimalist Condo":
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1400&q=80",
    "Family Home":
      "https://images.unsplash.com/photo-1560448071-9b65b2f3a1f2?auto=format&fit=crop&w=1400&q=80",
    "Investor Renovation":
      "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1400&q=80",
    Scandinavian:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1400&q=80",
    "High-End Rental":
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
  };
  return map[style] ?? map["Warm Luxury"];
}

