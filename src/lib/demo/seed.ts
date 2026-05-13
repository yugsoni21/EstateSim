const now = new Date();

function daysAgo(days: number) {
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
}

export const demoSeed = {
  properties: [
    {
      id: "prop_manhattan_penthouse",
      user_id: "demo",
      title: "Skyline Penthouse at One Mercer",
      address: "180 Mercer Street",
      city: "New York",
      province: "NY",
      country: "USA",
      price: 12800000,
      bedrooms: 4,
      bathrooms: 4,
      square_feet: 4200,
      property_type: "Penthouse",
      description:
        "Full-floor penthouse with private elevator access, wraparound terrace, sculptural marble kitchen, and panoramic skyline views built for high-net-worth city living.",
      status: "active",
      created_at: daysAgo(1),
    },
    {
      id: "prop_miami_waterfront",
      user_id: "demo",
      title: "Waterfront Glass Villa",
      address: "14 Palm Cove",
      city: "Miami",
      province: "FL",
      country: "USA",
      price: 9400000,
      bedrooms: 6,
      bathrooms: 7,
      square_feet: 6100,
      property_type: "Villa",
      description:
        "A modern tropical estate with dock access, double-height entertaining spaces, resort pool, and bespoke interior detailing for luxury waterfront buyers.",
      status: "active",
      created_at: daysAgo(2),
    },
    {
      id: "prop_toronto_condo",
      user_id: "demo",
      title: "Yorkville Designer Residence",
      address: "88 Cumberland Street",
      city: "Toronto",
      province: "ON",
      country: "Canada",
      price: 2399000,
      bedrooms: 2,
      bathrooms: 2,
      square_feet: 1680,
      property_type: "Condo",
      description:
        "Tailored for discerning downsizers and executives, this Yorkville residence blends concierge luxury, gallery-white interiors, and effortless walkability.",
      status: "active",
      created_at: daysAgo(3),
    },
    {
      id: "prop_vancouver_modern",
      user_id: "demo",
      title: "West Vancouver Oceanview Home",
      address: "22 Cypress Ridge",
      city: "Vancouver",
      province: "BC",
      country: "Canada",
      price: 6850000,
      bedrooms: 5,
      bathrooms: 5,
      square_feet: 5200,
      property_type: "Detached",
      description:
        "An architectural hillside home with floor-to-ceiling glazing, spa-inspired primary suite, and unobstructed ocean views from nearly every principal room.",
      status: "active",
      created_at: daysAgo(4),
    },
    {
      id: "prop_la_investor",
      user_id: "demo",
      title: "Beverly Hills Value-Add Estate",
      address: "975 Laurel Crest",
      city: "Los Angeles",
      province: "CA",
      country: "USA",
      price: 7900000,
      bedrooms: 5,
      bathrooms: 6,
      square_feet: 5800,
      property_type: "Estate",
      description:
        "A rare renovation or repositioning opportunity with scale, prestige address, and strong upside for an investor or custom-end-user vision.",
      status: "active",
      created_at: daysAgo(5),
    },
  ],
  property_images: [
    {
      id: "img_1",
      property_id: "prop_manhattan_penthouse",
      image_url:
        "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1400&q=80",
      image_type: "hero",
      created_at: daysAgo(1),
    },
    {
      id: "img_2",
      property_id: "prop_manhattan_penthouse",
      image_url:
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=80",
      image_type: "interior",
      created_at: daysAgo(1),
    },
    {
      id: "img_3",
      property_id: "prop_miami_waterfront",
      image_url:
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
      image_type: "hero",
      created_at: daysAgo(2),
    },
    {
      id: "img_4",
      property_id: "prop_toronto_condo",
      image_url:
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80",
      image_type: "hero",
      created_at: daysAgo(3),
    },
    {
      id: "img_5",
      property_id: "prop_vancouver_modern",
      image_url:
        "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1400&q=80",
      image_type: "hero",
      created_at: daysAgo(4),
    },
    {
      id: "img_6",
      property_id: "prop_la_investor",
      image_url:
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
      image_type: "hero",
      created_at: daysAgo(5),
    },
  ],
  marketing_packs: [
    {
      id: "mp_1",
      property_id: "prop_manhattan_penthouse",
      instagram_caption:
        "Manhattan, elevated. A full-floor penthouse with private elevator access, terrace moments, and skyline drama from sunrise to city lights. DM 'MERCER' for the private tour.",
      reel_script:
        "Open on skyline. Cut to the terrace. Move through the marble kitchen and sculpted living room. Close with sunset over the city and 'Private tours now available.'",
      youtube_script:
        "Welcome to One Mercer's skyline penthouse. Today we're walking through four bedrooms, bespoke interiors, and one of downtown's most dramatic terraces.",
      facebook_ad:
        "New to market: a Manhattan penthouse designed for buyers who want privacy, scale, and unforgettable views. Click to request the feature sheet.",
      email_campaign:
        "Subject: Private launch - One Mercer penthouse\n\nAn exceptional full-floor penthouse has just become available. Reply for pricing details, floor plans, and showing access.",
      luxury_listing_description:
        "Set above the city with commanding skyline exposure, this full-floor penthouse pairs quiet exclusivity with statement architecture, generous entertaining rooms, and a terrace worthy of private sunset showings.",
      created_at: daysAgo(1),
    },
    {
      id: "mp_2",
      property_id: "prop_toronto_condo",
      instagram_caption:
        "Yorkville sophistication meets lock-and-leave ease. Designer finishes, concierge living, and the address every luxury buyer knows. DM 'YORKVILLE' for details.",
      reel_script:
        "Street scene, lobby, living room, stone kitchen, primary suite, then a final shot of the neighborhood. CTA: 'Book your private tour today.'",
      youtube_script:
        "If you're looking for a refined Yorkville residence with concierge convenience and designer-level finishes, this walkthrough is for you.",
      facebook_ad:
        "A rare Yorkville residence offering elevated finishes, walkable luxury, and true turnkey living. Learn more today.",
      email_campaign:
        "Subject: Just listed in Yorkville\n\nA designer 2-bed residence with concierge luxury and premium walkability is now available. Reply for the full package.",
      luxury_listing_description:
        "Thoughtfully crafted for upscale urban living, this Yorkville residence delivers timeless finishes, elegant proportions, and immediate access to Toronto's best retail and dining.",
      created_at: daysAgo(3),
    },
  ],
  staging_results: [
    {
      id: "stg_1",
      property_id: "prop_la_investor",
      original_image_url:
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
      staged_image_url:
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=80",
      style: "renovation",
      prompt:
        "Luxury renovation concept with warm stone, soft oak flooring, layered lighting, and investor-friendly finishes.",
      created_at: daysAgo(2),
    },
    {
      id: "stg_2",
      property_id: "prop_vancouver_modern",
      original_image_url:
        "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1400&q=80",
      staged_image_url:
        "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=1400&q=80",
      style: "luxury",
      prompt:
        "High-end West Coast staging with sculptural furnishings, airy textures, and luxury entertaining zones.",
      created_at: daysAgo(4),
    },
  ],
  buyer_profiles: [
    {
      id: "buyer_1",
      user_id: "demo",
      name: "Global Penthouse Buyer",
      budget_min: 9000000,
      budget_max: 15000000,
      preferred_city: "New York",
      bedrooms: 3,
      bathrooms: 3,
      property_type: "Penthouse",
      lifestyle_preferences: "privacy, skyline views, concierge, entertaining",
      created_at: daysAgo(1),
    },
    {
      id: "buyer_2",
      user_id: "demo",
      name: "Luxury Condo Downsizer",
      budget_min: 1800000,
      budget_max: 3200000,
      preferred_city: "Toronto",
      bedrooms: 2,
      bathrooms: 2,
      property_type: "Condo",
      lifestyle_preferences: "walkable, concierge, turnkey, premium finishes",
      created_at: daysAgo(2),
    },
    {
      id: "buyer_3",
      user_id: "demo",
      name: "Value-Add Investor",
      budget_min: 5000000,
      budget_max: 9000000,
      preferred_city: "Los Angeles",
      bedrooms: 4,
      bathrooms: 4,
      property_type: "Estate",
      lifestyle_preferences: "upside, prestige address, renovation opportunity",
      created_at: daysAgo(3),
    },
  ],
  recommendations: [
    {
      id: "rec_1",
      buyer_profile_id: "buyer_1",
      property_id: "prop_manhattan_penthouse",
      match_score: 97,
      explanation:
        "An exceptional fit thanks to the New York location, full-floor privacy, skyline exposure, and entertaining-focused layout aligned with this buyer's luxury criteria.",
      created_at: daysAgo(1),
    },
    {
      id: "rec_2",
      buyer_profile_id: "buyer_2",
      property_id: "prop_toronto_condo",
      match_score: 95,
      explanation:
        "Matches the desired Yorkville-style lifestyle with turnkey finishes, concierge service, and a 2-bedroom layout within the buyer's budget range.",
      created_at: daysAgo(2),
    },
    {
      id: "rec_3",
      buyer_profile_id: "buyer_3",
      property_id: "prop_la_investor",
      match_score: 92,
      explanation:
        "Strong investor fit due to the Beverly Hills location, renovation upside, large footprint, and pricing aligned with the buyer's value-add mandate.",
      created_at: daysAgo(3),
    },
  ],
};

