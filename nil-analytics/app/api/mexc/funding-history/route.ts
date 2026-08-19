import { NextResponse } from "next/server";
import { getMexcFundingHistory } from "@/lib/mexc";

export const revalidate = 300;

export async function GET() {
  try {
    const data = await getMexcFundingHistory(1, 100);
    return NextResponse.json(data.resultList);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch funding history";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
