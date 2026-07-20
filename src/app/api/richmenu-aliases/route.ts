/**
 * Rich Menu Aliases API Routes
 * GET - List all rich menu aliases
 * POST - Create a new rich menu alias
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * GET /api/richmenu-aliases
 * List all rich menu aliases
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
    const response = await client.listRichMenuAliases();

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching rich menu aliases:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch rich menu aliases",
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/richmenu-aliases
 * Create a new rich menu alias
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
    const { richMenuAliasId, richMenuId } = body;

    if (!richMenuAliasId || !richMenuId) {
      return NextResponse.json(
        { error: "richMenuAliasId and richMenuId are required" },
        { status: 400 }
      );
    }

    const client = createLineAPIClient(token);
    await client.createRichMenuAlias(richMenuAliasId, richMenuId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error creating rich menu alias:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create rich menu alias",
      },
      { status: 500 }
    );
  }
}
