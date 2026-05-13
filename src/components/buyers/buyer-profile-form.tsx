"use client";

import * as React from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/loading-spinner";
import type { BuyerProfile } from "@/types/models";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, demoId, getDemoDB, setDemoDB } from "@/lib/demo/store";

const schema = z.object({
  name: z.string().min(2),
  budget_min: z.coerce.number().optional(),
  budget_max: z.coerce.number().optional(),
  preferred_city: z.string().optional(),
  bedrooms: z.coerce.number().int().optional(),
  bathrooms: z.coerce.number().int().optional(),
  property_type: z.string().optional(),
  lifestyle_preferences: z.string().optional(),
});

export type BuyerProfileValues = z.infer<typeof schema>;

export function BuyerProfileForm({
  onCreated,
}: {
  onCreated: (buyerProfile: BuyerProfile) => void;
}) {
  const form = useForm<BuyerProfileValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "Primary Buyer",
      budget_min: undefined,
      budget_max: undefined,
      preferred_city: "",
      bedrooms: undefined,
      bathrooms: undefined,
      property_type: "",
      lifestyle_preferences: "",
    },
  });

  const [loading, setLoading] = React.useState(false);

  async function onSubmit(values: BuyerProfileValues) {
    setLoading(true);
    try {
      if (demoEnabled()) {
        const db = getDemoDB();
        const buyer: BuyerProfile = {
          id: demoId("buyer"),
          user_id: "demo",
          created_at: new Date().toISOString(),
          name: values.name,
          budget_min: values.budget_min ?? null,
          budget_max: values.budget_max ?? null,
          preferred_city: values.preferred_city || null,
          bedrooms: values.bedrooms ?? null,
          bathrooms: values.bathrooms ?? null,
          property_type: values.property_type || null,
          lifestyle_preferences: values.lifestyle_preferences || null,
        };
        db.buyer_profiles.unshift(buyer);
        setDemoDB(db);
        toast("Buyer profile saved (demo).");
        onCreated(buyer);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("You must be signed in.");

      const { data, error } = await supabase
        .from("buyer_profiles")
        .insert({
          user_id: user.id,
          name: values.name,
          budget_min: values.budget_min ?? null,
          budget_max: values.budget_max ?? null,
          preferred_city: values.preferred_city || null,
          bedrooms: values.bedrooms ?? null,
          bathrooms: values.bathrooms ?? null,
          property_type: values.property_type || null,
          lifestyle_preferences: values.lifestyle_preferences || null,
        })
        .select("*")
        .single();
      if (error) throw error;

      toast("Buyer profile saved.");
      onCreated(data as BuyerProfile);
    } catch (e: any) {
      toast.error(e?.message ?? "Could not save buyer profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Buyer preferences</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="name">Profile name</Label>
            <Input id="name" placeholder="e.g. Downtown Condo Buyer" {...form.register("name")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget_min">Budget min</Label>
            <Input id="budget_min" inputMode="numeric" placeholder="500000" {...form.register("budget_min")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="budget_max">Budget max</Label>
            <Input id="budget_max" inputMode="numeric" placeholder="1200000" {...form.register("budget_max")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferred_city">Preferred city</Label>
            <Input id="preferred_city" placeholder="Toronto" {...form.register("preferred_city")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="property_type">Property type</Label>
            <Input id="property_type" placeholder="Condo / Detached" {...form.register("property_type")} />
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
            <Label htmlFor="lifestyle_preferences">Lifestyle preferences</Label>
            <Textarea
              id="lifestyle_preferences"
              rows={4}
              placeholder="e.g. walkable, near transit, quiet building, gym, concierge"
              {...form.register("lifestyle_preferences")}
            />
          </div>

          <div className="md:col-span-2 flex items-center justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? (
                <LoadingSpinner label="Saving" />
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" /> Save buyer profile
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

