import { NextRequest, NextResponse } from "next/server";
import { createScan, checkRateLimit, incrementRateLimit, getCachedScan, setCachedScan } from "@/lib/db/queries";
import { inngest } from "@/lib/inngest/client";
import { generateCacheKey } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { idea, audience, timeframe = 30, userId } = body;

    // Validate inputs
    if (!idea || typeof idea !== "string" || idea.length > 500) {
      return NextResponse.json(
        { error: "Idea description is required (max 500 characters)" },
        { status: 400 }
      );
    }

    if (!audience || typeof audience !== "string" || audience.length > 200) {
      return NextResponse.json(
        { error: "Target audience is required (max 200 characters)" },
        { status: 400 }
      );
    }

    if (![7, 30, 90].includes(timeframe)) {
      return NextResponse.json(
        { error: "Timeframe must be 7, 30, or 90 days" },
        { status: 400 }
      );
    }

    // Rate limiting for unauthenticated users
    if (!userId) {
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip") ||
        "unknown";

      const allowed = await checkRateLimit(ip);
      if (!allowed) {
        return NextResponse.json(
          {
            error: "Free scan limit reached (2/month). Sign up for more scans.",
            code: "RATE_LIMIT",
          },
          { status: 429 }
        );
      }

      await incrementRateLimit(ip);
    }

    // Check cache for identical recent scans
    const cacheKey = generateCacheKey(idea, audience, timeframe);
    const cachedScanId = await getCachedScan(cacheKey);
    if (cachedScanId) {
      return NextResponse.json({ scanId: cachedScanId, cached: true });
    }

    // Create scan record
    const scanId = await createScan(idea, audience, timeframe, userId);

    // Cache this scan
    await setCachedScan(cacheKey, scanId);

    // Trigger Inngest scan function
    await inngest.send({
      name: "scan/run",
      data: { scanId },
    });

    return NextResponse.json({ scanId, cached: false });
  } catch (error) {
    console.error("Scan creation error:", error);
    return NextResponse.json(
      { error: "Failed to create scan" },
      { status: 500 }
    );
  }
}
