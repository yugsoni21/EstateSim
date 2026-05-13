export type Profile = {
  id: string;
  full_name: string | null;
  company_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Property = {
  id: string;
  user_id: string;
  title: string;
  address: string | null;
  city: string | null;
  province: string | null;
  country: string | null;
  price: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  square_feet: number | null;
  property_type: string | null;
  description: string | null;
  status: string | null;
  created_at: string;
};

export type PropertyImage = {
  id: string;
  property_id: string;
  image_url: string;
  image_type: string | null;
  created_at: string;
};

export type MarketingPack = {
  id: string;
  property_id: string;
  instagram_caption: string | null;
  reel_script: string | null;
  youtube_script: string | null;
  facebook_ad: string | null;
  email_campaign: string | null;
  luxury_listing_description: string | null;
  created_at: string;
};

export type StagingResult = {
  id: string;
  property_id: string;
  original_image_url: string;
  staged_image_url: string;
  style: string | null;
  prompt: string | null;
  created_at: string;
};

export type BuyerProfile = {
  id: string;
  user_id: string;
  name: string;
  budget_min: number | null;
  budget_max: number | null;
  preferred_city: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  property_type: string | null;
  lifestyle_preferences: string | null;
  created_at: string;
};

export type Recommendation = {
  id: string;
  buyer_profile_id: string;
  property_id: string;
  match_score: number | null;
  explanation: string | null;
  created_at: string;
};

