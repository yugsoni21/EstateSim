export type BrandingSettings = {
  realtorName: string;
  companyName: string;
  email: string;
  phone: string;
  primaryCta: string;
  watermarkEnabled: boolean;
};

const BRANDING_KEY = "estateai_branding_v1";

export const defaultBranding: BrandingSettings = {
  realtorName: "Yug Soni",
  companyName: "EstateAI Realty Group",
  email: "demo@estateai.co",
  phone: "(555) 240-8200",
  primaryCta: "Book a private showing",
  watermarkEnabled: true,
};

export function getBrandingSettings(): BrandingSettings {
  if (typeof window === "undefined") return defaultBranding;
  try {
    const raw = localStorage.getItem(BRANDING_KEY);
    if (!raw) {
      localStorage.setItem(BRANDING_KEY, JSON.stringify(defaultBranding));
      return defaultBranding;
    }
    return { ...defaultBranding, ...JSON.parse(raw) };
  } catch {
    return defaultBranding;
  }
}

export function saveBrandingSettings(settings: BrandingSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(BRANDING_KEY, JSON.stringify(settings));
}

