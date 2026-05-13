"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Search, Sparkles, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/empty-state";
import { LoadingSpinner } from "@/components/loading-spinner";
import {
  MarketingPackViewer,
  type MarketingPackPayload,
  type MarketingTextField,
} from "@/components/marketing/marketing-pack-viewer";
import type { Property } from "@/types/models";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, getDemoDB, setDemoDB, demoId } from "@/lib/demo/store";

type MarketResearch = {
  market_summary: string;
  local_trends: string[];
  buyer_pain_points: string[];
  viral_content_angles: string[];
  investment_angle: string;
  social_media_hooks: string[];
  recommended_positioning: string;
  sources: Array<{ title: string; url: string }>;
};

export function MarketingGenerator({
  preselectPropertyId,
}: {
  preselectPropertyId?: string;
}) {
  const [properties, setProperties] = React.useState<Property[]>([]);
  const [propertyId, setPropertyId] = React.useState<string>(
    preselectPropertyId ?? ""
  );
  const [loadingProps, setLoadingProps] = React.useState(true);
  const [generating, setGenerating] = React.useState(false);
  const [generationStep, setGenerationStep] = React.useState<string | null>(null);
  const [regeneratingField, setRegeneratingField] =
    React.useState<MarketingTextField | null>(null);
  const [research, setResearch] = React.useState<MarketResearch | null>(null);
  const [pack, setPack] = React.useState<MarketingPackPayload | null>(null);

  React.useEffect(() => {
    let alive = true;
    async function run() {
      setLoadingProps(true);
      try {
        if (demoEnabled()) {
          const db = getDemoDB();
          const props = db.properties as Property[];
          if (!alive) return;
          setProperties(props);
          if (!propertyId && props[0]) setPropertyId(props[0].id);
          return;
        }

        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!alive) return;
        const props = (data ?? []) as Property[];
        setProperties(props);
        if (!propertyId && props[0]) setPropertyId(props[0].id);
      } catch (e: any) {
        toast.error(e?.message ?? "Could not load properties.");
      } finally {
        if (alive) setLoadingProps(false);
      }
    }
    run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleGenerate() {
    const property = properties.find((p) => p.id === propertyId);
    if (!property) {
      toast.error("Select a property first.");
      return;
    }

    setGenerating(true);
    setPack(null);
    setResearch(null);
    try {
      setGenerationStep("Researching local market trends...");
      const researchRes = await fetch("/api/research-market-trends", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          city: property.city,
          province: property.province,
          country: property.country,
          neighbourhood: property.address,
          property_type: property.property_type,
          price: property.price,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          description: property.description,
        }),
      });
      if (!researchRes.ok) throw new Error(await researchRes.text());
      const researchData = (await researchRes.json()) as MarketResearch;
      setResearch(researchData);
      setGenerationStep("Analyzing buyer demand...");
      await new Promise((resolve) => setTimeout(resolve, 200));
      setGenerationStep("Finding viral content angles...");
      await new Promise((resolve) => setTimeout(resolve, 200));
      setGenerationStep("Creating marketing strategy...");
      await new Promise((resolve) => setTimeout(resolve, 200));
      setGenerationStep("Generating content pack...");
      const res = await fetch("/api/generate-marketing", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ property }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to generate marketing.");
      }
      const data = (await res.json()) as MarketingPackPayload;
      setPack(data);

      if (demoEnabled()) {
        const db = getDemoDB();
        db.marketing_packs.unshift({
          id: demoId("mp"),
          property_id: propertyId,
          created_at: new Date().toISOString(),
          instagram_caption: data.instagram_caption,
          reel_script: data.instagram_reel_script,
          youtube_script: data.youtube_walkthrough_script,
          facebook_ad: data.facebook_ad,
          email_campaign: data.email_campaign,
          luxury_listing_description: data.strategy_brief,
        });
        setDemoDB(db);
      } else {
        const supabase = createSupabaseBrowserClient();
        await supabase.from("marketing_packs").insert({
          property_id: propertyId,
          instagram_caption: data.instagram_caption,
          reel_script: data.instagram_reel_script,
          youtube_script: data.youtube_walkthrough_script,
          facebook_ad: data.facebook_ad,
          email_campaign: data.email_campaign,
          luxury_listing_description: data.strategy_brief,
        });
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Generation failed.");
    } finally {
      setGenerating(false);
      setGenerationStep(null);
    }
  }

  async function handleRegenerate(field: MarketingTextField) {
    const property = properties.find((p) => p.id === propertyId);
    if (!property || !pack) return;

    setRegeneratingField(field);
    try {
      const res = await fetch("/api/generate-marketing", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ property, regenerate_field: field }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as Partial<MarketingPackPayload>;
      setPack((current) => (current ? { ...current, ...data } : current));
      toast.success(`${field.replaceAll("_", " ")} regenerated.`);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not regenerate this output.");
    } finally {
      setRegeneratingField(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              AI Marketing Engine
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
              Produce a luxury marketing pack in seconds.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              Select a property and instantly generate content for Instagram, Reels, YouTube, Facebook, email campaigns, and the final listing description.
            </p>
          </div>
          <Button asChild variant="secondary">
          <Link href="/properties/new">Create property</Link>
          </Button>
        </div>
      </div>

      {loadingProps ? (
        <LoadingSpinner label="Loading properties" />
      ) : properties.length ? (
        <div className="flex flex-col gap-4">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-md">
              <div className="mb-2 text-sm text-muted-foreground">Property</div>
              <Select
                value={propertyId}
                onValueChange={(v) => setPropertyId(v ?? "")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleGenerate} disabled={generating || !propertyId}>
              {generating ? (
                <LoadingSpinner label="Generating" />
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" /> Generate Marketing Pack
                </>
              )}
            </Button>
            </div>
          </div>

          {generating && generationStep ? (
            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Loader2 className="h-4 w-4 animate-spin" />
                AI Marketing Team In Progress
              </div>
              <div className="text-sm text-muted-foreground">{generationStep}</div>
            </div>
          ) : null}

          {pack ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    Market Research Status
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Live research and strategy generation completed for this listing.
                  </div>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <TrendingUp className="h-4 w-4 text-amber-200" />
                    Trend Insights
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {research
                      ? research.local_trends[0]
                      : `${pack.sources.length} market signals and source links informing the angle.`}
                  </div>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Search className="h-4 w-4 text-sky-200" />
                    Strategy Brief
                  </div>
                  <div className="line-clamp-3 text-sm text-muted-foreground">
                    {pack.strategy_brief}
                  </div>
                </div>
              </div>

              {research ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
                    <div className="mb-3 font-medium">Trend Insights</div>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {research.local_trends.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
                    <div className="mb-3 font-medium">Buyer Demand + Viral Angles</div>
                    <div className="space-y-3 text-sm text-muted-foreground">
                      {research.buyer_pain_points.slice(0, 2).map((item) => (
                        <div key={item}>• {item}</div>
                      ))}
                      {research.viral_content_angles.slice(0, 2).map((item) => (
                        <div key={item}>• {item}</div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              <MarketingPackViewer
                pack={pack}
                onRegenerate={handleRegenerate}
                regeneratingField={regeneratingField}
              />
            </div>
          ) : null}
        </div>
      ) : (
        <EmptyState
          title="No properties yet"
          description="Create a property listing first, then generate a marketing pack."
          actionLabel="Create property"
          actionHref="/properties/new"
        />
      )}
    </div>
  );
}

