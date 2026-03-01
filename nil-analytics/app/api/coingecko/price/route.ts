import { NextResponse } from "next/server";
import { getLivePrice } from "@/lib/coingecko";

export const revalidate = 60;

export async function GET() {
  try {
    const data = await getLivePrice();
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch price";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
