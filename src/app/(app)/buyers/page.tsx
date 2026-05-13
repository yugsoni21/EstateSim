"use client";

import * as React from "react";
import { toast } from "sonner";

import { BuyerProfileForm } from "@/components/buyers/buyer-profile-form";
import { RecommendationCard } from "@/components/buyers/recommendation-card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { BuyerProfile, Property } from "@/types/models";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, getDemoDB } from "@/lib/demo/store";

type RecommendationResult = {
  property_id: string;
  match_score: number;
  explanation: string;
  property: Property;
};

export default function BuyerRecommendationPage() {
  const [buyer, setBuyer] = React.useState<BuyerProfile | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<RecommendationResult[]>([]);

  async function recommend(profile: BuyerProfile) {
    setLoading(true);
    setResults([]);
    try {
      const demoProps = demoEnabled()
        ? ((getDemoDB().properties ?? []) as Property[])
        : undefined;
      const res = await fetch("/api/recommend-properties", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ buyer_profile: profile, properties: demoProps }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { recommendations: RecommendationResult[] };
      setResults(data.recommendations);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not recommend properties.");
    } finally {
      setLoading(false);
    }
  }

  async function loadLatestBuyer() {
    try {
      if (demoEnabled()) {
        const db = getDemoDB();
        const latest = (db.buyer_profiles as BuyerProfile[])[0] ?? null;
        if (latest) setBuyer(latest);
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("buyer_profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1);
      if (error) throw error;
      const latest = ((data ?? [])[0] as BuyerProfile) ?? null;
      if (latest) setBuyer(latest);
    } catch {
      // ignore
    }
  }

  React.useEffect(() => {
    void loadLatestBuyer();
  }, []);

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Buyer Matching
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Match buyers with homes they instantly understand.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Capture preferences, budgets, and lifestyle signals, then return presentation-ready recommendations with clear reasoning.
          </p>
        </div>
        {buyer ? (
          <Button variant="secondary" onClick={() => recommend(buyer)} disabled={loading}>
            {loading ? <LoadingSpinner label="Matching" /> : "Run recommendations"}
          </Button>
        ) : null}
        </div>
      </div>

      <BuyerProfileForm
        onCreated={(bp) => {
          setBuyer(bp);
          void recommend(bp);
        }}
      />

      {loading ? <LoadingSpinner label="Generating top matches" /> : null}

      {results.length ? (
        <div className="grid gap-4">
          {results.map((r) => (
            <RecommendationCard
              key={r.property_id}
              propertyId={r.property_id}
              title={r.property.title}
              score={r.match_score}
              explanation={r.explanation}
            />
          ))}
        </div>
      ) : buyer && !loading ? (
        <div className="text-sm text-muted-foreground">
          No recommendations yet. Create some properties, then run matching.
        </div>
      ) : null}
    </div>
  );
}

