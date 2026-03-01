import { NextResponse } from "next/server";
import { getMarketChart } from "@/lib/coingecko";
import type { TimeRange } from "@/lib/types";

export const revalidate = 300;

const VALID_DAYS = new Set<string>(["7", "30", "90", "365", "max"]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const days = searchParams.get("days") ?? "30";

    if (!VALID_DAYS.has(days)) {
      return NextResponse.json(
        { error: `Invalid days parameter: ${days}` },
        { status: 400 },
      );
    }

    const data = await getMarketChart(days as TimeRange);
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch market chart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
