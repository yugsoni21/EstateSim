import { NextResponse } from "next/server";

import {
  marketResearchInputSchema,
  researchMarketTrends,
} from "@/lib/ai/market-research";

export async function POST(req: Request) {
  try {
    const input = marketResearchInputSchema.parse(await req.json());
    const research = await researchMarketTrends(input);
    return NextResponse.json(research);
  } catch (e: any) {
    return new NextResponse(e?.message ?? "Bad Request", { status: 400 });
  }
}

