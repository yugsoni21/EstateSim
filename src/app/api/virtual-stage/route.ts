import { NextResponse } from "next/server";
import { z } from "zod";

import { getStagingProvider, MockStagingProvider } from "@/lib/staging/provider";

const schema = z.object({
  property_id: z.string().optional(),
  image_url: z.string().url(),
  style: z.enum([
    "Modern Luxury",
    "Minimalist Condo",
    "Family Home",
    "Investor Renovation",
    "Scandinavian",
    "Warm Luxury",
    "High-End Rental",
  ]),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const provider = getStagingProvider();

    try {
      const out = await provider.stage({
        image_url: body.image_url,
        style: body.style,
      });
      return NextResponse.json({
        staged_image_url: out.staged_image_url,
        prompt: out.prompt,
        provider: out.provider,
      });
    } catch {
      const fallback = await new MockStagingProvider().stage({
        image_url: body.image_url,
        style: body.style,
      });
      return NextResponse.json({
        staged_image_url: fallback.staged_image_url,
        prompt: fallback.prompt,
        provider: fallback.provider,
      });
    }
  } catch (e: any) {
    return new NextResponse(e?.message ?? "Bad Request", { status: 400 });
  }
}

