import { NextResponse } from "next/server";
import { getMexcKline } from "@/lib/mexc";

export const revalidate = 300;

export async function GET() {
  try {
    const data = await getMexcKline();
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch kline data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
