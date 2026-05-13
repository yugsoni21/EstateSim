"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { getBrandingSettings } from "@/lib/branding";
import { demoEnabled, getDemoDB } from "@/lib/demo/store";
import type { Property } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PropertyPreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = React.useState<Property | null>(null);
  const branding = getBrandingSettings();

  React.useEffect(() => {
    if (demoEnabled()) {
      const db = getDemoDB();
      const found = (db.properties as Property[]).find((x) => x.id === id) ?? null;
      setProperty(found);
    }
  }, [id]);

  if (!property) {
    return (
      <div className="container py-20 text-white">
        <div className="text-sm text-muted-foreground">Preview unavailable.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container py-10">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent p-8 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Presented by {branding.companyName}
            </div>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">{property.title}</h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
              {[property.address, property.city, property.province, property.country]
                .filter(Boolean)
                .join(", ")}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Price</div><div className="mt-2 text-xl font-semibold">{property.price ? `$${property.price.toLocaleString()}` : "Upon request"}</div></CardContent></Card>
              <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Bedrooms</div><div className="mt-2 text-xl font-semibold">{property.bedrooms ?? "—"}</div></CardContent></Card>
              <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Bathrooms</div><div className="mt-2 text-xl font-semibold">{property.bathrooms ?? "—"}</div></CardContent></Card>
              <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground">Square Feet</div><div className="mt-2 text-xl font-semibold">{property.square_feet ?? "—"}</div></CardContent></Card>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Listing Description</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-7 text-muted-foreground">
              {property.description}
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href={`mailto:${branding.email}?subject=Interested%20in%20${encodeURIComponent(property.title)}`}>
                {branding.primaryCta}
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/">Powered by EstateAI</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

