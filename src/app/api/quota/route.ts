/**
 * Quota API Routes
 * GET - Get message quota and consumption data
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * GET /api/quota
 * Get message quota limit and consumption for current month
 */
export async function GET(request: NextRequest) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const client = createLineAPIClient(token);

    // Get quota and consumption data
    const [quota, consumption] = await Promise.all([
      client.getMessageQuota(),
      client.getMessageConsumption(),
    ]);

    return NextResponse.json({
      quota,
      consumption,
    });
  } catch (error) {
    console.error("Error fetching quota data:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch quota data",
      },
      { status: 500 }
    );
  }
}
