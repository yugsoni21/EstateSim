"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { DashboardCard } from "@/components/dashboard-card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, getDemoDB } from "@/lib/demo/store";
import type { Property } from "@/types/models";
import { stripHtml } from "@/lib/html";

type Metrics = {
  totalProperties: number;
  marketingPacks: number;
  stagedImages: number;
  buyerMatches: number;
  recentProperties: Array<{
    id: string;
    title: string;
    created_at: string;
    city?: string | null;
    price?: number | null;
    description?: string | null;
  }>;
  demo: boolean;
};

function recentMatchesQuery(p: Metrics["recentProperties"][number], q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const desc = p.description ? stripHtml(p.description) : "";
  const hay = [p.title, p.city, desc].filter(Boolean).join(" ").toLowerCase();
  return hay.includes(needle);
}

export default function DashboardPage() {
  const [listSearch, setListSearch] = React.useState("");
  const [metrics, setMetrics] = React.useState<Metrics>({
    totalProperties: 0,
    marketingPacks: 0,
    stagedImages: 0,
    buyerMatches: 0,
    recentProperties: [],
    demo: true,
  });

  React.useEffect(() => {
    let alive = true;
    async function load() {
      try {
        if (demoEnabled()) {
          const db = getDemoDB();
          if (!alive) return;
          setMetrics({
            totalProperties: db.properties.length,
            marketingPacks: db.marketing_packs.length,
            stagedImages: db.staging_results.length,
            buyerMatches: db.recommendations.length,
            recentProperties: (db.properties as Property[])
              .slice()
              .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
              .slice(0, 25)
              .map((p) => ({
                id: p.id,
                title: p.title,
                created_at: p.created_at,
                city: p.city,
                price: p.price,
                description: p.description,
              })),
            demo: true,
          });
          return;
        }

        const supabase = createSupabaseBrowserClient();
        const [properties, marketingPacks, stagingResults, buyerMatches, recent] =
          await Promise.all([
            supabase.from("properties").select("*", { count: "exact", head: true }),
            supabase.from("marketing_packs").select("*", { count: "exact", head: true }),
            supabase.from("staging_results").select("*", { count: "exact", head: true }),
            supabase.from("recommendations").select("*", { count: "exact", head: true }),
            supabase
              .from("properties")
              .select("id,title,created_at,city,price,description")
              .order("created_at", { ascending: false })
              .limit(25),
          ]);
        if (!alive) return;
        setMetrics({
          totalProperties: properties.count ?? 0,
          marketingPacks: marketingPacks.count ?? 0,
          stagedImages: stagingResults.count ?? 0,
          buyerMatches: buyerMatches.count ?? 0,
          recentProperties: (recent.data ?? []) as Metrics["recentProperties"],
          demo: false,
        });
      } catch (e: any) {
        toast.error(e?.message ?? "Could not load dashboard.");
      }
    }
    void load();
    return () => {
      alive = false;
    };
  }, []);

  const filteredRecent = React.useMemo(
    () => metrics.recentProperties.filter((p) => recentMatchesQuery(p, listSearch)),
    [metrics.recentProperties, listSearch],
  );

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-[0.2em] text-zinc-400">Overview</div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
              Premium listing growth, all in one operating system.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400 md:text-base">
              Generate client-ready marketing, stage visuals instantly, and match buyers to inventory with explanations that feel concierge-level.
            </p>
            {metrics.demo ? (
              <div className="mt-4 inline-flex rounded-full border border-amber-400/20 bg-amber-300/10 px-3 py-1 text-xs text-amber-100">
                Demo mode loaded with luxury sample data for realtor presentations
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/properties/new">
                <Plus className="mr-2 h-4 w-4" /> Add Listing
              </Link>
            </Button>
            <Button variant="secondary" asChild size="lg">
              <Link href="/marketing">
                <Sparkles className="mr-2 h-4 w-4" /> Launch Marketing Pack
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <DashboardCard title="Total Properties" value={metrics.totalProperties} description="Luxury inventory under management" icon={TrendingUp} />
        <DashboardCard title="Marketing Packs" value={metrics.marketingPacks} description="Client-ready campaigns generated" icon={Sparkles} />
        <DashboardCard title="Staged Images" value={metrics.stagedImages} description="Visual transformations delivered" icon={ImageIcon} />
        <DashboardCard title="Buyer Matches" value={metrics.buyerMatches} description="Qualified recommendations created" icon={Users} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl">Recent luxury properties</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                The listings getting the most attention in your workspace.
              </p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/properties">
                View all <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="flex flex-col gap-2 sm:flex-row sm:items-center"
              onSubmit={(e) => e.preventDefault()}
              role="search"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  placeholder="Search recent listings…"
                  className="pl-9"
                  aria-label="Search recent listings"
                />
              </div>
            </form>
            {metrics.recentProperties.length ? (
              <>
                {filteredRecent.length ? (
                  <div className="space-y-3">
                    {filteredRecent.map((p, index) => (
                      <Link
                        key={p.id}
                        href={`/properties/${p.id}`}
                        className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:bg-white/[0.06]"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-transparent text-sm font-semibold">
                            {String(index + 1).padStart(2, "0")}
                          </div>
                          <div>
                            <div className="font-medium">{p.title}</div>
                            <div className="mt-1 text-sm text-muted-foreground">
                              {p.city ?? "Location"} ·{" "}
                              {typeof p.price === "number"
                                ? `$${p.price.toLocaleString()}`
                                : "Price on request"}
                            </div>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(p.created_at).toLocaleDateString()}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center text-sm text-muted-foreground">
                    {`No listings match "${listSearch.trim()}". Clear the search to see all recent properties.`}
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                title="No properties yet"
                description="Create your first listing to generate marketing packs and staged images."
                actionLabel="Create property"
                actionHref="/properties/new"
              />
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full justify-start" variant="secondary">
                <Link href="/marketing">
                  <Sparkles className="mr-2 h-4 w-4" /> Generate marketing pack
                </Link>
              </Button>
              <Button asChild className="w-full justify-start" variant="secondary">
                <Link href="/staging">
                  <ImageIcon className="mr-2 h-4 w-4" /> Virtual stage a listing
                </Link>
              </Button>
              <Button asChild className="w-full justify-start" variant="secondary">
                <Link href="/buyers">
                  <Users className="mr-2 h-4 w-4" /> Run buyer recommendations
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Why this demo sells</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>Every core module is preloaded with realistic luxury inventory and buyer stories.</p>
              <p>Use it live with agents to show content generation, staging, and buyer matching in under two minutes.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

