import { NextResponse } from "next/server";
import { getTickers } from "@/lib/coingecko";

export const revalidate = 300;

export async function GET() {
  try {
    const data = await getTickers();
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch tickers";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
