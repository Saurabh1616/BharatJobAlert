import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { filterJobs } from "@/lib/jobs";
import { getMergedJobs } from "@/lib/telegramLive";

export async function GET(request: NextRequest) {
  await connection();

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || undefined;
  const category = searchParams.get("category") || undefined;
  const qualification = searchParams.get("qualification") || undefined;
  const state = searchParams.get("state") || undefined;
  const status = searchParams.get("status") || undefined;

  const allJobs = await getMergedJobs();

  const filtered = filterJobs(allJobs, {
    searchQuery: q,
    category,
    qualification,
    state,
    status,
  });

  return NextResponse.json(
    {
      total: filtered.length,
      jobs: filtered,
      updatedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    }
  );
}
