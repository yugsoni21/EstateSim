export const env = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? "",
  REPLICATE_API_TOKEN: process.env.REPLICATE_API_TOKEN ?? "",
  TAVILY_API_KEY: process.env.TAVILY_API_KEY ?? "",
  PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY ?? "",
};

export const flags = {
  hasSupabase:
    Boolean(env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  hasSupabaseServiceRole: Boolean(env.SUPABASE_SERVICE_ROLE_KEY),
  hasOpenAI: Boolean(env.OPENAI_API_KEY),
  hasReplicate: Boolean(env.REPLICATE_API_TOKEN),
  hasTavily: Boolean(env.TAVILY_API_KEY),
  hasPerplexity: Boolean(env.PERPLEXITY_API_KEY),
};

