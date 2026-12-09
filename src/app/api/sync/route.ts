import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getMergedJobs, fetchLiveTelegramJobs } from "@/lib/telegramLive";

export async function GET() {
  await connection();

  try {
    const liveJobs = await fetchLiveTelegramJobs();
    const allMerged = await getMergedJobs();

    return NextResponse.json(
      {
        success: true,
        message: `Live sync complete. ${liveJobs.length} live updates merged.`,
        liveCount: liveJobs.length,
        total: allMerged.length,
        jobs: allMerged,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (err: any) {
    console.error("[API Sync] Live scan error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Failed to trigger live sync",
      },
      { status: 500 }
    );
  }
}
