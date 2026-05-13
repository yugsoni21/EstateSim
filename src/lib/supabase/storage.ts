import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export const STORAGE_BUCKETS = {
  propertyImages: "property-images",
  stagingResults: "staging-results",
} as const;

export async function uploadPublicImage(params: {
  bucket: string;
  path: string;
  file: File;
}) {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.storage
    .from(params.bucket)
    .upload(params.path, params.file, {
      upsert: true,
      contentType: params.file.type || undefined,
    });
  if (error) throw error;

  const { data: publicData } = supabase.storage
    .from(params.bucket)
    .getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl: publicData.publicUrl,
  };
}

