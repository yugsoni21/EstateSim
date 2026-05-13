"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, demoId, getDemoDB, setDemoDB } from "@/lib/demo/store";
import { stripHtml } from "@/lib/html";

const PropertyDescriptionEditor = dynamic(
  () =>
    import("@/components/properties/property-description-editor").then(
      (mod) => mod.PropertyDescriptionEditor
    ),
  {
    ssr: false,
    loading: () => (
      <div className="overflow-hidden rounded-md border border-input bg-muted/20">
        <Skeleton className="h-10 w-full rounded-none border-b border-input" />
        <Skeleton className="min-h-[220px] w-full rounded-none" />
      </div>
    ),
  }
);

const schema = z.object({
  title: z.string().min(2),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  country: z.string().optional(),
  price: z.coerce.number().optional(),
  bedrooms: z.coerce.number().int().optional(),
  bathrooms: z.coerce.number().int().optional(),
  square_feet: z.coerce.number().int().optional(),
  property_type: z.string().optional(),
  description: z.string().optional(),
  status: z.string().optional(),
});

export type PropertyFormValues = z.infer<typeof schema>;

function normalizeDescription(html: string | undefined) {
  if (!html?.trim()) return null;
  if (!stripHtml(html)) return null;
  return html;
}

export function PropertyForm() {
  const router = useRouter();
  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      address: "",
      city: "",
      province: "",
      country: "",
      price: undefined,
      bedrooms: undefined,
      bathrooms: undefined,
      square_feet: undefined,
      property_type: "",
      description: "",
      status: "active",
    },
  });

  const [loading, setLoading] = React.useState(false);

  async function onSubmit(values: PropertyFormValues) {
    setLoading(true);
    try {
      if (demoEnabled()) {
        const db = getDemoDB();
        const id = demoId("prop");
        const now = new Date().toISOString();
        db.properties.unshift({
          id,
          user_id: "demo",
          created_at: now,
          ...values,
          description: normalizeDescription(values.description) ?? undefined,
          price: values.price ?? null,
          bedrooms: values.bedrooms ?? null,
          bathrooms: values.bathrooms ?? null,
          square_feet: values.square_feet ?? null,
        });
        setDemoDB(db);
        toast("Created property (demo).");
        router.push(`/properties/${id}`);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();
      if (userErr) throw userErr;
      if (!user) throw new Error("You must be signed in.");

      const { data, error } = await supabase
        .from("properties")
        .insert({
          user_id: user.id,
          title: values.title,
          address: values.address || null,
          city: values.city || null,
          province: values.province || null,
          country: values.country || null,
          price: values.price ?? null,
          bedrooms: values.bedrooms ?? null,
          bathrooms: values.bathrooms ?? null,
          square_feet: values.square_feet ?? null,
          property_type: values.property_type || null,
          description: normalizeDescription(values.description),
          status: values.status || "active",
        })
        .select("id")
        .single();
      if (error) throw error;

      toast("Created property.");
      router.push(`/properties/${data.id}`);
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message ?? "Could not create property.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Property details</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="Luxury 2-bed condo with skyline views" {...form.register("title")} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" placeholder="123 Market St" {...form.register("address")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input id="city" placeholder="Toronto" {...form.register("city")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="province">Province/State</Label>
            <Input id="province" placeholder="ON" {...form.register("province")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input id="country" placeholder="Canada" {...form.register("country")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property_type">Property type</Label>
            <Input id="property_type" placeholder="Condo / Detached / Townhome" {...form.register("property_type")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price</Label>
            <Input id="price" inputMode="numeric" placeholder="999000" {...form.register("price")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="square_feet">Square feet</Label>
            <Input id="square_feet" inputMode="numeric" placeholder="1200" {...form.register("square_feet")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bedrooms">Bedrooms</Label>
            <Input id="bedrooms" inputMode="numeric" placeholder="2" {...form.register("bedrooms")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bathrooms">Bathrooms</Label>
            <Input id="bathrooms" inputMode="numeric" placeholder="2" {...form.register("bathrooms")} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Controller
              name="description"
              control={form.control}
              render={({ field }) => (
                <PropertyDescriptionEditor
                  id="description"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  disabled={loading}
                />
              )}
            />
          </div>

          <div className="md:col-span-2 flex items-center justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? <LoadingSpinner label="Creating" /> : "Create property"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

