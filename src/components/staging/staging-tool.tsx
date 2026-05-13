"use client";

import * as React from "react";
import { toast } from "sonner";
import { Wand2 } from "lucide-react";

import { getBrandingSettings } from "@/lib/branding";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { Property, PropertyImage } from "@/types/models";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, demoId, getDemoDB, setDemoDB } from "@/lib/demo/store";

const styles = [
  "Modern Luxury",
  "Minimalist Condo",
  "Family Home",
  "Investor Renovation",
  "Scandinavian",
  "Warm Luxury",
  "High-End Rental",
] as const;

type Style = (typeof styles)[number];

export function StagingTool({ preselectPropertyId }: { preselectPropertyId?: string }) {
  const [properties, setProperties] = React.useState<Property[]>([]);
  const [images, setImages] = React.useState<PropertyImage[]>([]);
  const [propertyId, setPropertyId] = React.useState(preselectPropertyId ?? "");
  const [imageUrl, setImageUrl] = React.useState("");
  const [style, setStyle] = React.useState<Style>("Modern Luxury");
  const [loading, setLoading] = React.useState(true);
  const [generating, setGenerating] = React.useState(false);
  const [result, setResult] = React.useState<{
    staged_image_url: string;
    prompt: string;
    provider?: string;
  } | null>(null);

  React.useEffect(() => {
    let alive = true;
    async function run() {
      setLoading(true);
      try {
        if (demoEnabled()) {
          const db = getDemoDB();
          const props = db.properties as Property[];
          if (!alive) return;
          setProperties(props);
          const pid = propertyId || props[0]?.id || "";
          setPropertyId(pid);
          const imgs = (db.property_images as PropertyImage[]).filter((x) => x.property_id === pid);
          setImages(imgs);
          if (!imageUrl && imgs[0]) setImageUrl(imgs[0].image_url);
          return;
        }

        const supabase = createSupabaseBrowserClient();
        const { data: props, error: pErr } = await supabase
          .from("properties")
          .select("*")
          .order("created_at", { ascending: false });
        if (pErr) throw pErr;
        if (!alive) return;
        const list = (props ?? []) as Property[];
        setProperties(list);
        const pid = propertyId || list[0]?.id || "";
        setPropertyId(pid);
        if (pid) {
          const { data: imgs, error: iErr } = await supabase
            .from("property_images")
            .select("*")
            .eq("property_id", pid)
            .order("created_at", { ascending: false });
          if (iErr) throw iErr;
          if (!alive) return;
          const imgList = (imgs ?? []) as PropertyImage[];
          setImages(imgList);
          if (!imageUrl && imgList[0]) setImageUrl(imgList[0].image_url);
        }
      } catch (e: any) {
        toast.error(e?.message ?? "Could not load properties/images.");
      } finally {
        if (alive) setLoading(false);
      }
    }
    run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onPropertyChange(nextId: string | null) {
    const resolved = nextId ?? "";
    if (!resolved) return;
    setPropertyId(resolved);
    setResult(null);
    setImageUrl("");
    try {
      if (demoEnabled()) {
        const db = getDemoDB();
        const imgs = (db.property_images as PropertyImage[]).filter(
          (x) => x.property_id === resolved
        );
        setImages(imgs);
        if (imgs[0]) setImageUrl(imgs[0].image_url);
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { data: imgs, error } = await supabase
        .from("property_images")
        .select("*")
        .eq("property_id", resolved)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const imgList = (imgs ?? []) as PropertyImage[];
      setImages(imgList);
      if (imgList[0]) setImageUrl(imgList[0].image_url);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not load images.");
    }
  }

  async function generate() {
    if (!propertyId) {
      toast.error("Select a property.");
      return;
    }
    if (!imageUrl) {
      toast.error("Select an image.");
      return;
    }

    setGenerating(true);
    setResult(null);
    try {
      const res = await fetch("/api/virtual-stage", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ property_id: propertyId, image_url: imageUrl, style }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as {
        staged_image_url: string;
        prompt: string;
        provider?: string;
      };
      setResult(data);

      if (demoEnabled()) {
        const db = getDemoDB();
        db.staging_results.unshift({
          id: demoId("stg"),
          property_id: propertyId,
          original_image_url: imageUrl,
          staged_image_url: data.staged_image_url,
          style,
          prompt: data.prompt,
          created_at: new Date().toISOString(),
        });
        setDemoDB(db);
      } else {
        const supabase = createSupabaseBrowserClient();
        await supabase.from("staging_results").insert({
          property_id: propertyId,
          original_image_url: imageUrl,
          staged_image_url: data.staged_image_url,
          style,
          prompt: data.prompt,
        });
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Virtual staging failed.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Staging Tool</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <LoadingSpinner label="Loading" />
        ) : (
          <>
            <div className="grid gap-3 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5 md:grid-cols-3">
              <div>
                <div className="mb-2 text-sm text-muted-foreground">Property</div>
                <Select value={propertyId} onValueChange={onPropertyChange}>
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
              <div>
                <div className="mb-2 text-sm text-muted-foreground">Image</div>
                <Select
                  value={imageUrl}
                  onValueChange={(v) => setImageUrl(v ?? "")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={images.length ? "Select an image" : "No images yet"} />
                  </SelectTrigger>
                  <SelectContent>
                    {images.map((img) => (
                      <SelectItem key={img.id} value={img.image_url}>
                        {img.image_url.slice(0, 36)}…
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="mb-2 text-sm text-muted-foreground">Style</div>
                <Select value={style} onValueChange={(v) => setStyle(v as Style)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {styles.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={generate} disabled={generating || !imageUrl} size="lg">
              {generating ? (
                <LoadingSpinner label="Generating" />
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Virtual Stage
                </>
              )}
            </Button>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm font-medium">Original</div>
                <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-muted/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl || "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=1200&q=80"}
                    alt="Original"
                    className="h-64 w-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium">Staged</div>
                <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-muted/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={result?.staged_image_url || "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80"}
                    alt="Staged"
                    className="h-64 w-full object-cover"
                  />
                  {(demoEnabled() || result?.provider === "mock") &&
                  getBrandingSettings().watermarkEnabled ? (
                    <div className="pointer-events-none absolute bottom-3 right-3 m-3 inline-flex rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/90">
                      {getBrandingSettings().companyName} Demo
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {result ? (
              <div className="flex flex-col gap-3 rounded-[1.25rem] border border-white/10 bg-white/[0.03] p-4 text-sm text-muted-foreground">
                <div>
                  Prompt: <span className="text-foreground">{result.prompt}</span>
                </div>
                <div>
                  <Button
                    variant="secondary"
                    onClick={generate}
                    disabled={generating || !imageUrl}
                  >
                    Regenerate staged result
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}

