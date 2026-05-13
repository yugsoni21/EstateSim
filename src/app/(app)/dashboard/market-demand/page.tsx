"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  Loader2,
  Radar,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { DashboardCard } from "@/components/dashboard-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type MarketDemandPayload = {
  city_summary: string;
  demand_score: number;
  top_neighbourhoods: Array<{
    name: string;
    demand_score: number;
    why_demand_is_high: string;
    likely_buyer_personas: string[];
    popular_property_types: string[];
    price_range: string;
    marketing_angle: string;
  }>;
  buyer_personas: Array<{
    persona_name: string;
    age_range: string;
    income_range: string;
    goals: string[];
    concerns: string[];
    what_they_search_for: string[];
    best_marketing_channels: string[];
    messaging_angle: string;
  }>;
  property_type_demand: Array<{
    label: string;
    demand_score: number;
    insight: string;
  }>;
  price_range_demand: Array<{
    label: string;
    demand_score: number;
    insight: string;
  }>;
  search_trends: string[];
  rental_demand: string;
  investor_demand: string;
  recommendations_for_realtor: string[];
  sources: Array<{ title: string; url: string }>;
};

const buyerTypes = [
  "buyer",
  "renter",
  "investor",
  "first-time buyer",
  "family",
  "student",
  "luxury buyer",
] as const;

const loadingStates = [
  "Scanning city demand...",
  "Analyzing neighbourhood activity...",
  "Identifying buyer personas...",
  "Finding property search trends...",
  "Preparing realtor strategy...",
];

function BarChart({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ label: string; demand_score: number; insight: string }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {rows.map((row) => (
          <div key={row.label} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{row.label}</span>
              <span className="text-muted-foreground">{row.demand_score}/100</span>
            </div>
            <div className="h-3 rounded-full bg-white/5">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-amber-300 via-white to-sky-300"
                style={{ width: `${row.demand_score}%` }}
              />
            </div>
            <div className="text-sm text-muted-foreground">{row.insight}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default function MarketDemandPage() {
  const [form, setForm] = React.useState({
    city: "Toronto",
    province: "Ontario",
    country: "Canada",
    property_type: "Condo",
    budget_min: "500000",
    budget_max: "1200000",
    buyer_type: "buyer",
  });
  const [loading, setLoading] = React.useState(false);
  const [loadingStep, setLoadingStep] = React.useState<string | null>(null);
  const [data, setData] = React.useState<MarketDemandPayload | null>(null);

  React.useEffect(() => {
    if (!loading) return;
    let i = 0;
    setLoadingStep(loadingStates[0]);
    const id = window.setInterval(() => {
      i = (i + 1) % loadingStates.length;
      setLoadingStep(loadingStates[i]);
    }, 1200);
    return () => window.clearInterval(id);
  }, [loading]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setData(null);

    try {
      const res = await fetch("/api/market-demand-intelligence", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          city: form.city,
          province: form.province,
          country: form.country,
          property_type: form.property_type,
          budget_min: form.budget_min ? Number(form.budget_min) : null,
          budget_max: form.budget_max ? Number(form.budget_max) : null,
          buyer_type: form.buyer_type,
        }),
      });

      if (!res.ok) throw new Error(await res.text());
      const result = (await res.json()) as MarketDemandPayload;
      setData(result);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not analyze market demand.");
    } finally {
      setLoading(false);
      setLoadingStep(null);
    }
  }

  const hottestNeighbourhood = data?.top_neighbourhoods[0];
  const topPersona = data?.buyer_personas[0];
  const topPropertyType = data?.property_type_demand[0];

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="text-xs uppercase tracking-[0.2em] text-zinc-400">
              Market Demand Intelligence
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
              See where demand is rising before you launch the listing.
            </h1>
            <p className="mt-4 text-sm leading-7 text-zinc-400 md:text-base">
              Research live city demand, neighbourhood momentum, buyer personas, price-band interest,
              and renter or investor signals so your marketing angle is driven by demand, not guesswork.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary">
            <Link href="/marketing">
              <Sparkles className="mr-2 h-4 w-4" />
              Open Marketing Engine
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Demand Scanner</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">City</label>
              <Input
                value={form.city}
                onChange={(e) => setForm((current) => ({ ...current, city: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Province/State</label>
              <Input
                value={form.province}
                onChange={(e) => setForm((current) => ({ ...current, province: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Country</label>
              <Input
                value={form.country}
                onChange={(e) => setForm((current) => ({ ...current, country: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Property type</label>
              <Input
                value={form.property_type}
                onChange={(e) =>
                  setForm((current) => ({ ...current, property_type: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Budget min</label>
              <Input
                type="number"
                value={form.budget_min}
                onChange={(e) => setForm((current) => ({ ...current, budget_min: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Budget max</label>
              <Input
                type="number"
                value={form.budget_max}
                onChange={(e) => setForm((current) => ({ ...current, budget_max: e.target.value }))}
              />
            </div>
            <div className="space-y-2 lg:col-span-2">
              <label className="text-sm text-muted-foreground">Buyer type</label>
              <Select
                value={form.buyer_type}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    buyer_type: value ?? current.buyer_type,
                  }))
                }
              >
                <SelectTrigger className="h-11 w-full rounded-xl border-white/10 bg-white/[0.03]">
                  <SelectValue placeholder="Select buyer type" />
                </SelectTrigger>
                <SelectContent>
                  {buyerTypes.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="lg:col-span-4 flex flex-wrap items-center gap-3">
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Radar className="mr-2 h-4 w-4" />}
                Run Demand Intelligence
              </Button>
              <div className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted-foreground">
                AI-estimated insights. Exact search volume is not shown unless directly sourced.
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Card>
          <CardContent className="flex min-h-40 items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {loadingStep}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {data ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <DashboardCard
              title="Overall Demand Score"
              value={`${data.demand_score}/100`}
              description="AI-estimated city-level demand momentum"
              icon={TrendingUp}
            />
            <DashboardCard
              title="Hottest Neighbourhood"
              value={hottestNeighbourhood?.name ?? "-"}
              description={hottestNeighbourhood?.marketing_angle ?? "Top-ranked neighbourhood opportunity"}
              icon={Target}
            />
            <DashboardCard
              title="Most Active Buyer Type"
              value={topPersona?.persona_name ?? "-"}
              description={topPersona?.messaging_angle ?? "Highest-intent persona surfaced"}
              icon={Users}
            />
            <DashboardCard
              title="Top Property Type"
              value={topPropertyType?.label ?? "-"}
              description={topPropertyType?.insight ?? "Most responsive property segment"}
              icon={Building2}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">City Demand Heatmap + Neighbourhood Ranking</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-[1.5rem] border border-white/10 bg-gradient-to-br from-sky-300/10 via-white/[0.03] to-amber-300/10 p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="font-medium">{form.city} demand outlook</div>
                    <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-muted-foreground">
                      Confidence: AI-estimated
                    </div>
                  </div>
                  <p className="text-sm leading-7 text-muted-foreground">{data.city_summary}</p>
                </div>
                <div className="overflow-hidden rounded-[1.5rem] border border-white/10">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-white/[0.03] text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">Neighbourhood</th>
                        <th className="px-4 py-3">Demand</th>
                        <th className="px-4 py-3">Buyer Personas</th>
                        <th className="px-4 py-3">Marketing Angle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.top_neighbourhoods.map((row) => (
                        <tr key={row.name} className="border-t border-white/10 align-top">
                          <td className="px-4 py-4">
                            <div className="font-medium">{row.name}</div>
                            <div className="mt-1 text-xs text-muted-foreground">{row.price_range}</div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-100">
                              {row.demand_score}/100
                            </div>
                          </td>
                          <td className="px-4 py-4 text-muted-foreground">
                            {row.likely_buyer_personas.join(", ")}
                          </td>
                          <td className="px-4 py-4 text-muted-foreground">{row.marketing_angle}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Search Trend Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.search_trends.map((trend) => (
                  <div
                    key={trend}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-muted-foreground"
                  >
                    {trend}
                  </div>
                ))}
                <div className="grid gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                      <Search className="h-4 w-4" />
                      Rental Demand
                    </div>
                    <div className="text-sm text-muted-foreground">{data.rental_demand}</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                      <BadgeDollarSign className="h-4 w-4" />
                      Investor Demand
                    </div>
                    <div className="text-sm text-muted-foreground">{data.investor_demand}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <BarChart title="Property Type Demand" rows={data.property_type_demand} />
            <BarChart title="Price Range Demand" rows={data.price_range_demand} />
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl">Buyer Persona Insights</CardTitle>
              </div>
              <div className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted-foreground">
                Confidence label: AI-estimated from live research and market signals
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 xl:grid-cols-3">
              {data.buyer_personas.map((persona) => (
                <div
                  key={persona.persona_name}
                  className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-lg font-semibold">{persona.persona_name}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {persona.age_range} · {persona.income_range}
                      </div>
                    </div>
                    <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-300">
                      Persona
                    </div>
                  </div>
                  <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                    <div>
                      <div className="mb-1 font-medium text-white">Goals</div>
                      <div>{persona.goals.join(", ")}</div>
                    </div>
                    <div>
                      <div className="mb-1 font-medium text-white">Concerns</div>
                      <div>{persona.concerns.join(", ")}</div>
                    </div>
                    <div>
                      <div className="mb-1 font-medium text-white">What they search for</div>
                      <div>{persona.what_they_search_for.join(", ")}</div>
                    </div>
                    <div>
                      <div className="mb-1 font-medium text-white">Best channels</div>
                      <div>{persona.best_marketing_channels.join(", ")}</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                      <div className="mb-1 font-medium text-white">Messaging angle</div>
                      <div>{persona.messaging_angle}</div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Marketing Recommendations</CardTitle>
                <Button asChild variant="secondary">
                  <Link href="/marketing">
                    Use this insight for a listing
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.recommendations_for_realtor.map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-muted-foreground"
                  >
                    {item}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Sources</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.sources.map((source) => (
                  <a
                    key={source.url}
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-muted-foreground transition hover:bg-white/[0.06] hover:text-white"
                  >
                    {source.title}
                  </a>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}

