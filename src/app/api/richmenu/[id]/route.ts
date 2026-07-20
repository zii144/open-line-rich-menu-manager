/**
 * Rich Menu API Routes - Single Menu
 * GET - Get rich menu by ID
 * PUT - Update rich menu (delete old, create new)
 * DELETE - Delete rich menu
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * GET /api/richmenu/[id]
 * Get rich menu by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const { id } = await params;
    const client = createLineAPIClient(token);
    const richMenu = await client.getRichMenu(id);

    return NextResponse.json(richMenu);
  } catch (error) {
    console.error("Error fetching rich menu:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch rich menu",
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/richmenu/[id]
 * Update rich menu (delete old, create new)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const client = createLineAPIClient(token);

    // Get existing aliases for this menu before deleting
    let existingAlias: { richMenuAliasId: string; richMenuId: string } | null =
      null;
    try {
      const aliasesResponse = await client.listRichMenuAliases();
      existingAlias =
        aliasesResponse.aliases.find((a) => a.richMenuId === id) || null;
    } catch (error) {
      console.warn("Could not fetch existing aliases:", error);
    }

    // Download the existing image before deleting
    let existingImage: Blob | null = null;
    try {
      existingImage = await client.downloadRichMenuImage(id);
    } catch (error) {
      console.warn("Could not download existing image:", error);
    }

    // Delete the old rich menu
    await client.deleteRichMenu(id);

    // Create new rich menu with updated data
    const result = await client.createRichMenu(body);

    // Upload the existing image to the new rich menu if we have one
    if (existingImage) {
      await client.uploadRichMenuImage(result.richMenuId, existingImage);
    }

    // Recreate the alias for the new menu ID if one existed
    if (existingAlias) {
      try {
        await client.createRichMenuAlias(
          existingAlias.richMenuAliasId,
          result.richMenuId
        );
      } catch (error) {
        console.warn("Could not recreate alias:", error);
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error updating rich menu:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update rich menu",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/richmenu/[id]
 * Delete rich menu
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "LINE channel access token not configured" },
        { status: 500 }
      );
    }

    const { id } = await params;
    const client = createLineAPIClient(token);
    await client.deleteRichMenu(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting rich menu:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to delete rich menu",
      },
      { status: 500 }
    );
  }
}
