/**
 * Rich Menu API Routes
 * GET - List all rich menus
 * POST - Create a new rich menu
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * GET /api/richmenu
 * List all rich menus
 */
export async function GET() {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const client = createLineAPIClient(token);
    const response = await client.listRichMenus();

    // Get default rich menu ID
    let defaultRichMenuId: string | null = null;
    try {
      const defaultResult = await client.getDefaultRichMenuId();
      defaultRichMenuId = defaultResult.richMenuId;
    } catch {
      // No default menu set
    }

    return NextResponse.json({
      richmenus: response.richmenus,
      defaultRichMenuId,
    });
  } catch (error) {
    console.error("Error fetching rich menus:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch rich menus",
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/richmenu
 * Create a new rich menu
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
    const client = createLineAPIClient(token);

    // Create rich menu
    const result = await client.createRichMenu(body);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error creating rich menu:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create rich menu",
      },
      { status: 500 }
    );
  }
}
