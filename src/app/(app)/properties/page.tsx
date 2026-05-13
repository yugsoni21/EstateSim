"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Home, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { PropertyCard } from "@/components/properties/property-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Property } from "@/types/models";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, getDemoDB } from "@/lib/demo/store";
import { stripHtml } from "@/lib/html";

function propertyMatchesQuery(p: Property, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const hay = [
    p.title,
    p.city,
    p.address,
    p.province,
    p.country,
    p.property_type,
    stripHtml(p.description ?? ""),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(needle);
}

function PropertiesListInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qParam = searchParams.get("q") ?? "";
  const [loading, setLoading] = React.useState(true);
  const [properties, setProperties] = React.useState<Property[]>([]);
  const [localQuery, setLocalQuery] = React.useState(qParam);

  React.useEffect(() => {
    setLocalQuery(qParam);
  }, [qParam]);

  React.useEffect(() => {
    let alive = true;
    async function run() {
      setLoading(true);
      try {
        if (demoEnabled()) {
          const db = getDemoDB();
          if (alive) setProperties(db.properties as Property[]);
          return;
        }

        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (alive) setProperties((data ?? []) as Property[]);
      } catch (e: any) {
        toast.error(e?.message ?? "Could not load properties.");
      } finally {
        if (alive) setLoading(false);
      }
    }
    run();
    return () => {
      alive = false;
    };
  }, []);

  const filtered = React.useMemo(
    () => properties.filter((p) => propertyMatchesQuery(p, qParam)),
    [properties, qParam],
  );

  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, []);

  function scheduleUrlUpdate(next: string) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const t = next.trim();
      const href = t ? `/properties?q=${encodeURIComponent(t)}` : "/properties";
      router.replace(href, { scroll: false });
    }, 300);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Properties
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
            Showcase every listing like a luxury launch.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Your inventory is presented in a clean, presentation-ready workspace with property detail hubs, image libraries, and AI tools just one click away.
          </p>
        </div>
        <Button asChild>
          <Link href="/properties/new">
            <Plus className="mr-2 h-4 w-4" /> Create property
          </Link>
        </Button>
      </div>

      <form
        className="flex max-w-xl flex-col gap-2 sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          const t = localQuery.trim();
          router.push(t ? `/properties?q=${encodeURIComponent(t)}` : "/properties");
        }}
        role="search"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={localQuery}
            onChange={(e) => {
              const v = e.target.value;
              setLocalQuery(v);
              scheduleUrlUpdate(v);
            }}
            placeholder="Search by title, city, address, description…"
            className="pl-9"
            aria-label="Filter properties"
          />
        </div>
        <Button type="submit" variant="secondary" className="sm:w-auto">
          Search
        </Button>
      </form>

      {loading ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[360px] w-full rounded-[1.5rem]" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {filtered.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      ) : properties.length ? (
        <EmptyState
          icon={Search}
          title="No matches"
          description="Try a different search term or clear the filter to see all listings."
          actionLabel="Clear search"
          actionHref="/properties"
        />
      ) : (
        <EmptyState
          icon={Home}
          title="No properties yet"
          description="Create your first listing to generate marketing packs and staged images."
          actionLabel="Create property"
          actionHref="/properties/new"
        />
      )}
    </div>
  );
}

export default function PropertiesListPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8">
          <Skeleton className="h-24 w-full max-w-2xl rounded-xl" />
          <Skeleton className="h-10 w-full max-w-xl rounded-md" />
          <div className="grid gap-5 xl:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[360px] w-full rounded-[1.5rem]" />
            ))}
          </div>
        </div>
      }
    >
      <PropertiesListInner />
    </Suspense>
  );
}
