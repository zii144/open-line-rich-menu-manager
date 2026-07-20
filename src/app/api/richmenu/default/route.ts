/**
 * Default Rich Menu API Routes
 * POST - Set default rich menu
 * DELETE - Cancel default rich menu
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * POST /api/richmenu/default
 * Set default rich menu
 */
export async function POST(request: NextRequest) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { richMenuId } = body;

    if (!richMenuId) {
      return NextResponse.json(
        { error: "richMenuId is required" },
        { status: 400 }
      );
    }

    const client = createLineAPIClient(token);
    await client.setDefaultRichMenu(richMenuId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error setting default rich menu:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to set default rich menu",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/richmenu/default
 * Cancel default rich menu
 */
export async function DELETE() {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const client = createLineAPIClient(token);
    await client.cancelDefaultRichMenu();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error canceling default rich menu:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to cancel default rich menu",
      },
      { status: 500 }
    );
  }
}
