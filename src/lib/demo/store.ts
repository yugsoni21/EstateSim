import { demoSeed } from "@/lib/demo/seed";

const KEY = "estateai_demo_v1";
const VERSION_KEY = "estateai_demo_v1_seeded";

type DemoDB = {
  properties: any[];
  property_images: any[];
  marketing_packs: any[];
  staging_results: any[];
  buyer_profiles: any[];
  recommendations: any[];
};

function safeParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function demoEnabled() {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function getDemoDB(): DemoDB {
  if (typeof window === "undefined") {
    return demoSeed;
  }

  const parsed = safeParse<DemoDB>(localStorage.getItem(KEY));
  if (!parsed) {
    localStorage.setItem(KEY, JSON.stringify(demoSeed));
    localStorage.setItem(VERSION_KEY, "1");
    return demoSeed;
  }

  if (!localStorage.getItem(VERSION_KEY)) {
    const merged = {
      ...demoSeed,
      ...parsed,
      properties: parsed.properties?.length ? parsed.properties : demoSeed.properties,
      property_images: parsed.property_images?.length
        ? parsed.property_images
        : demoSeed.property_images,
      marketing_packs: parsed.marketing_packs?.length
        ? parsed.marketing_packs
        : demoSeed.marketing_packs,
      staging_results: parsed.staging_results?.length
        ? parsed.staging_results
        : demoSeed.staging_results,
      buyer_profiles: parsed.buyer_profiles?.length
        ? parsed.buyer_profiles
        : demoSeed.buyer_profiles,
      recommendations: parsed.recommendations?.length
        ? parsed.recommendations
        : demoSeed.recommendations,
    };
    localStorage.setItem(KEY, JSON.stringify(merged));
    localStorage.setItem(VERSION_KEY, "1");
    return merged;
  }

  return parsed;
}

export function setDemoDB(next: DemoDB) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function demoId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

