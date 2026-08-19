import { NextResponse } from "next/server";
import { getMexcTicker } from "@/lib/mexc";

export const revalidate = 60;

export async function GET() {
  try {
    const data = await getMexcTicker();
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch MEXC ticker";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
