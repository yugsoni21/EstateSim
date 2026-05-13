"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/loading-spinner";
import {
  STORAGE_BUCKETS,
  uploadPublicImage,
} from "@/lib/supabase/storage";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { demoEnabled, demoId, getDemoDB, setDemoDB } from "@/lib/demo/store";

export function ImageUploader({
  propertyId,
  onUploaded,
}: {
  propertyId: string;
  onUploaded?: () => void;
}) {
  const [loading, setLoading] = React.useState(false);

  async function handleFile(file: File) {
    setLoading(true);
    try {
      if (demoEnabled()) {
        const db = getDemoDB();
        const id = demoId("img");
        db.property_images.unshift({
          id,
          property_id: propertyId,
          image_url: URL.createObjectURL(file),
          image_type: "photo",
          created_at: new Date().toISOString(),
        });
        setDemoDB(db);
        toast("Uploaded image (demo).");
        onUploaded?.();
        return;
      }

      const path = `${propertyId}/${Date.now()}_${file.name}`.replaceAll(" ", "_");
      const uploaded = await uploadPublicImage({
        bucket: STORAGE_BUCKETS.propertyImages,
        path,
        file,
      });

      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from("property_images").insert({
        property_id: propertyId,
        image_url: uploaded.publicUrl,
        image_type: "photo",
      });
      if (error) throw error;

      toast("Uploaded image.");
      onUploaded?.();
    } catch (e: any) {
      toast.error(
        e?.message ??
          "Could not upload. Ensure storage buckets exist and allow uploads."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl">Property images</CardTitle>
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          onClick={() =>
            toast(
              "Tip: create buckets `property-images` and `staging-results` in Supabase Storage."
            )
          }
        >
          Storage help
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          <Input
            type="file"
            accept="image/*"
            disabled={loading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
              e.currentTarget.value = "";
            }}
          />
          <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-muted-foreground md:flex">
            <Upload className="h-4 w-4" /> Auto-upload on choose
          </div>
        </div>
        {loading ? <LoadingSpinner label="Uploading" /> : null}
      </CardContent>
    </Card>
  );
}

