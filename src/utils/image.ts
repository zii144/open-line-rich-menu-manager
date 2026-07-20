/**
 * Image processing utilities
 */

import { RichMenuSize } from "@/types/line";

/**
 * Load image from file
 */
export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };

    img.src = url;
  });
}

/**
 * Get image dimensions
 */
export async function getImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  const img = await loadImageFromFile(file);
  return {
    width: img.width,
    height: img.height,
  };
}

/**
 * Resize image to target size
 */
export async function resizeImage(
  file: File,
  targetSize: RichMenuSize
): Promise<Blob> {
  const img = await loadImageFromFile(file);

  // Create canvas
  const canvas = document.createElement("canvas");
  canvas.width = targetSize.width;
  canvas.height = targetSize.height;

  // Draw resized image
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  ctx.drawImage(img, 0, 0, targetSize.width, targetSize.height);

  // Convert to blob
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Failed to create blob from canvas"));
        }
      },
      file.type || "image/png",
      0.95
    );
  });
}

/**
 * Create object URL from file
 */
export function createImageUrl(file: File): string {
  return URL.createObjectURL(file);
}

/**
 * Revoke object URL
 */
export function revokeImageUrl(url: string): void {
  URL.revokeObjectURL(url);
}

/**
 * Convert blob to file
 */
export function blobToFile(blob: Blob, filename: string, type: string): File {
  return new File([blob], filename, { type });
}

/**
 * Download image from URL
 */
export async function downloadImage(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download image: ${response.statusText}`);
  }
  return response.blob();
}

/**
 * Create canvas with image
 */
export async function createCanvasWithImage(
  file: File,
  size?: RichMenuSize
): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }> {
  const img = await loadImageFromFile(file);

  const canvas = document.createElement("canvas");
  canvas.width = size?.width ?? img.width;
  canvas.height = size?.height ?? img.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return { canvas, ctx };
}
