"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  Bath,
  BedDouble,
  Home,
  Ruler,
  Sparkles,
  Image as ImageIcon,
  Share2,
  Users,
} from "lucide-react";

import { getBrandingSettings } from "@/lib/branding";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { ImageUploader } from "@/components/properties/image-uploader";
import type { Property, PropertyImage } from "@/types/models";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, getDemoDB } from "@/lib/demo/store";
import { looksLikeHtml } from "@/lib/html";

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = React.useState(true);
  const [property, setProperty] = React.useState<Property | null>(null);
  const [images, setImages] = React.useState<PropertyImage[]>([]);

  async function refresh() {
    setLoading(true);
    try {
      if (demoEnabled()) {
        const db = getDemoDB();
        const p = (db.properties as Property[]).find((x) => x.id === id) ?? null;
        const imgs = (db.property_images as PropertyImage[]).filter(
          (x) => x.property_id === id
        );
        setProperty(p);
        setImages(imgs);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { data: p, error: pErr } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (pErr) throw pErr;

      const { data: imgs, error: iErr } = await supabase
        .from("property_images")
        .select("*")
        .eq("property_id", id)
        .order("created_at", { ascending: false });
      if (iErr) throw iErr;

      setProperty((p as Property) ?? null);
      setImages((imgs ?? []) as PropertyImage[]);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not load property.");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-[220px] w-full rounded-xl" />
      </div>
    );
  }

  if (!property) {
    return (
      <EmptyState
        icon={Home}
        title="Property not found"
        description="This listing may have been deleted or you don’t have access."
        actionLabel="Back to properties"
        actionHref="/properties"
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Property Detail
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
              {property.title}
            </h1>
            <div className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              {[property.address, property.city, property.province, property.country]
                .filter(Boolean)
                .join(", ")}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="glass-panel rounded-2xl p-4">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Price</div>
                <div className="mt-2 text-lg font-semibold">
                  {typeof property.price === "number"
                    ? `$${property.price.toLocaleString()}`
                    : "—"}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                  <BedDouble className="h-3.5 w-3.5" /> Bedrooms
                </div>
                <div className="mt-2 text-lg font-semibold">{property.bedrooms ?? "—"}</div>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                  <Bath className="h-3.5 w-3.5" /> Bathrooms
                </div>
                <div className="mt-2 text-lg font-semibold">{property.bathrooms ?? "—"}</div>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                  <Ruler className="h-3.5 w-3.5" /> Square feet
                </div>
                <div className="mt-2 text-lg font-semibold">{property.square_feet ?? "—"}</div>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-3">
            <div className="rounded-[1.75rem] border border-white/10 bg-black/30 p-5">
              <div className="text-sm font-medium text-white">Launch listing workflow</div>
              <div className="mt-2 text-sm leading-6 text-muted-foreground">
                Generate premium content, staging concepts, and buyer matches from this page.
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <Link href={`/marketing?propertyId=${encodeURIComponent(property.id)}`}>
              <Sparkles className="mr-2 h-4 w-4" /> Generate Marketing Pack
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href={`/staging?propertyId=${encodeURIComponent(property.id)}`}>
              <ImageIcon className="mr-2 h-4 w-4" /> Virtual Stage
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/buyers">
              <Users className="mr-2 h-4 w-4" /> Buyer Matches
            </Link>
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              const url = `${window.location.origin}/preview/${property.id}`;
              await navigator.clipboard.writeText(url);
              toast.success("Shareable preview link copied.");
            }}
          >
            <Share2 className="mr-2 h-4 w-4" /> Copy Preview Link
          </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Listing overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs uppercase tracking-wide">Price</div>
                <div className="text-foreground">
                  {typeof property.price === "number"
                    ? `$${property.price.toLocaleString()}`
                    : "—"}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide">Type</div>
                <div className="text-foreground">{property.property_type ?? "—"}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide">Beds / Baths</div>
                <div className="text-foreground">
                  {property.bedrooms ?? "—"} bd · {property.bathrooms ?? "—"} ba
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide">Square feet</div>
                <div className="text-foreground">{property.square_feet ?? "—"}</div>
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide">Description</div>
              {property.description ? (
                looksLikeHtml(property.description) ? (
                  <div
                    className="property-rich-text mt-1 text-foreground [&_a]:underline [&_blockquote]:border-l [&_blockquote]:border-white/20 [&_blockquote]:pl-3 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: property.description }}
                  />
                ) : (
                  <div className="mt-1 whitespace-pre-wrap text-foreground">{property.description}</div>
                )
              ) : (
                <div className="mt-1 text-foreground">—</div>
              )}
            </div>
          </CardContent>
        </Card>

        <ImageUploader propertyId={property.id} onUploaded={refresh} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Image library</CardTitle>
        </CardHeader>
        <CardContent>
          {images.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {images.map((img) => (
                <a
                  key={img.id}
                  href={img.image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-muted/30"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.image_url}
                    alt="Property"
                    className="h-56 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/90">
                    {getBrandingSettings().companyName}
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No images yet"
              description="Upload a few listing photos to enable staging and richer marketing packs."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

