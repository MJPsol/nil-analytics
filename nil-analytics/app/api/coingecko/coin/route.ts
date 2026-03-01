import { NextResponse } from "next/server";
import { getCoinData } from "@/lib/coingecko";

export const revalidate = 300;

export async function GET() {
  try {
    const data = await getCoinData();
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch coin data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
