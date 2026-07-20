/**
 * Rich Menu Alias API Routes - Single Alias
 * GET - Get rich menu alias by ID
 * PUT - Update rich menu alias
 * DELETE - Delete rich menu alias
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * GET /api/richmenu-aliases/[aliasId]
 * Get rich menu alias by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ aliasId: string }> }
) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const { aliasId } = await params;
    const client = createLineAPIClient(token);
    const alias = await client.getRichMenuAlias(aliasId);

    return NextResponse.json(alias);
  } catch (error) {
    console.error("Error fetching rich menu alias:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch rich menu alias",
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/richmenu-aliases/[aliasId]
 * Update rich menu alias
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ aliasId: string }> }
) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const { aliasId } = await params;
    const body = await request.json();
    const { richMenuAliasId, richMenuId } = body;

    if (!richMenuId) {
      return NextResponse.json(
        { error: "richMenuId is required" },
        { status: 400 }
      );
    }

    const client = createLineAPIClient(token);

    // If the alias ID is being changed, we need to delete the old one and create a new one
    // LINE API doesn't support changing the alias ID directly
    if (richMenuAliasId && richMenuAliasId !== aliasId) {
      // Delete the old alias
      await client.deleteRichMenuAlias(aliasId);
      // Create a new alias with the new ID
      await client.createRichMenuAlias(richMenuAliasId, richMenuId);
    } else {
      // Just update the rich menu ID mapping
      await client.updateRichMenuAlias(aliasId, richMenuId);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating rich menu alias:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update rich menu alias",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/richmenu-aliases/[aliasId]
 * Delete rich menu alias
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ aliasId: string }> }
) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const { aliasId } = await params;
    const client = createLineAPIClient(token);
    await client.deleteRichMenuAlias(aliasId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting rich menu alias:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete rich menu alias",
      },
      { status: 500 }
    );
  }
}
