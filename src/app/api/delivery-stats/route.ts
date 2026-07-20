/**
 * Delivery Stats API Routes
 * GET - Get message delivery statistics for a specific date
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * GET /api/delivery-stats?date=YYYYMMDD
 * Get message delivery statistics for reply, push, multicast, and broadcast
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

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (!date) {
      return NextResponse.json(
        { error: "Date parameter is required (format: YYYYMMDD)" },
        { status: 400 }
      );
    }

    // Validate date format (YYYYMMDD)
    const dateRegex = /^\d{8}$/;
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { error: "Invalid date format. Use YYYYMMDD" },
        { status: 400 }
      );
    }

    const client = createLineAPIClient(token);

    // Get all delivery stats in parallel
    const [replyStats, pushStats, multicastStats, broadcastStats] =
      await Promise.all([
        client.getReplyDeliveryStats(date),
        client.getPushDeliveryStats(date),
        client.getMulticastDeliveryStats(date),
        client.getBroadcastDeliveryStats(date),
      ]);

    return NextResponse.json({
      date,
      replyStats,
      pushStats,
      multicastStats,
      broadcastStats,
    });
  } catch (error) {
    console.error("Error fetching delivery stats:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch delivery stats",
      },
      { status: 500 }
    );
  }
}
