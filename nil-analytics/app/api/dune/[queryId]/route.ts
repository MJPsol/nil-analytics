import { NextResponse } from "next/server";
import { getLatestResults } from "@/lib/dune";

export const revalidate = 900;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ queryId: string }> },
) {
  try {
    const { queryId } = await params;
    const id = Number(queryId);

    if (Number.isNaN(id) || id <= 0) {
      return NextResponse.json(
        { error: `Invalid queryId: ${queryId}` },
        { status: 400 },
      );
    }

    const rows = await getLatestResults(id);
    return NextResponse.json(rows);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch Dune results";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
