import { NextResponse } from "next/server";

import {
  getMarketDemandIntelligence,
  marketDemandInputSchema,
} from "@/lib/ai/market-demand";

export async function POST(req: Request) {
  try {
    const input = marketDemandInputSchema.parse(await req.json());
    const result = await getMarketDemandIntelligence(input);
    return NextResponse.json(result);
  } catch (e: any) {
    return new NextResponse(e?.message ?? "Bad Request", { status: 400 });
  }
}

