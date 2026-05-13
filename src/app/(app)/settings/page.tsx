"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Palette, Settings } from "lucide-react";

import { getBrandingSettings, saveBrandingSettings, type BrandingSettings } from "@/lib/branding";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { signOut } from "@/lib/supabase/auth";

export default function SettingsPage() {
  const router = useRouter();
  const [branding, setBranding] = React.useState<BrandingSettings | null>(null);

  React.useEffect(() => {
    setBranding(getBrandingSettings());
  }, []);

  async function handleSignOut() {
    try {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
        toast("Demo mode: no session to sign out.");
        router.push("/");
        return;
      }
      const { error } = await signOut();
      if (error) throw error;
      toast("Signed out.");
      router.push("/");
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message ?? "Could not sign out.");
    }
  }

  function updateBranding<K extends keyof BrandingSettings>(key: K, value: BrandingSettings[K]) {
    if (!branding) return;
    const next = { ...branding, [key]: value };
    setBranding(next);
    saveBrandingSettings(next);
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-8">
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Settings
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Account & workspace settings
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Manage the workspace experience, demo environment, and your account session.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Settings className="h-4 w-4" /> Profile settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            In the MVP, profile editing is coming next. Auth, RLS, and all core
            workflows are already wired.
          </div>
          <Button variant="secondary" onClick={() => toast("Coming soon: update profile.")}>
            Edit profile
          </Button>
          <Button variant="destructive" onClick={handleSignOut}>
            Sign out
          </Button>
        </CardContent>
      </Card>

      {branding ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Palette className="h-4 w-4" /> Realtor branding
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="realtorName">Realtor name</Label>
              <Input
                id="realtorName"
                value={branding.realtorName}
                onChange={(e) => updateBranding("realtorName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyName">Company name</Label>
              <Input
                id="companyName"
                value={branding.companyName}
                onChange={(e) => updateBranding("companyName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={branding.email}
                onChange={(e) => updateBranding("email", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={branding.phone}
                onChange={(e) => updateBranding("phone", e.target.value)}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="cta">Primary CTA</Label>
              <Input
                id="cta"
                value={branding.primaryCta}
                onChange={(e) => updateBranding("primaryCta", e.target.value)}
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div>
                <div className="font-medium">Watermark staged demo images</div>
                <div className="text-sm text-muted-foreground">
                  Adds branded demo watermark overlays to staged outputs.
                </div>
              </div>
              <Switch
                checked={branding.watermarkEnabled}
                onCheckedChange={(checked) =>
                  updateBranding("watermarkEnabled", Boolean(checked))
                }
              />
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

