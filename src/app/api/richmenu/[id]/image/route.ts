/**
 * Rich Menu Image API Routes
 * POST - Upload image to rich menu
 * GET - Download rich menu image
 */

import { NextRequest, NextResponse } from "next/server";
import { createLineAPIClient } from "@/lib/line-api";

/**
 * POST /api/richmenu/[id]/image
 * Upload image to rich menu
 */
export async function POST(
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
    const formData = await request.formData();
    const file = formData.get("image") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    const client = createLineAPIClient(token);
    await client.uploadRichMenuImage(id, file);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error uploading rich menu image:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to upload image",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/richmenu/[id]/image
 * Download rich menu image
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
    const imageBlob = await client.downloadRichMenuImage(id);

    return new NextResponse(imageBlob, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Error downloading rich menu image:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to download image",
      },
      { status: 500 }
    );
  }
}
