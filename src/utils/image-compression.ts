/**
 * Image Compression Utilities
 * Handles automatic compression of images to meet LINE API requirements
 */

import { RICH_MENU_IMAGE_SPECS } from "@/lib/constants";

export interface CompressionResult {
  success: boolean;
  compressedFile?: File;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  error?: string;
}

export interface CompressionOptions {
  maxFileSize?: number;
  quality?: number;
  maxAttempts?: number;
  onProgress?: (attempt: number, quality: number) => void;
}

/**
 * Compress an image file to meet size requirements
 */
export async function compressImage(
  file: File,
  options: CompressionOptions = {}
): Promise<CompressionResult> {
  const {
    maxFileSize = RICH_MENU_IMAGE_SPECS.MAX_FILE_SIZE,
    quality = RICH_MENU_IMAGE_SPECS.COMPRESSION_QUALITY,
    maxAttempts = RICH_MENU_IMAGE_SPECS.MAX_COMPRESSION_ATTEMPTS,
    onProgress,
  } = options;

  const originalSize = file.size;
  let currentQuality = quality;
  let attempts = 0;

  // If file is already within size limit, return as-is
  if (originalSize <= maxFileSize) {
    return {
      success: true,
      compressedFile: file,
      originalSize,
      compressedSize: originalSize,
      compressionRatio: 1,
    };
  }

  try {
    // Create canvas for compression
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("無法建立畫布上下文");
    }

    // Load image
    const img = await loadImageFromFile(file);
    canvas.width = img.width;
    canvas.height = img.height;

    // Draw image to canvas
    ctx.drawImage(img, 0, 0);

    // Try compression with decreasing quality
    while (attempts < maxAttempts) {
      attempts++;
      onProgress?.(attempts, currentQuality);

      // Convert canvas to blob with current quality
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((result) => resolve(result!), file.type, currentQuality);
      });

      const compressedSize = blob.size;

      // Check if size is acceptable
      if (compressedSize <= maxFileSize) {
        // Create new file with compressed data
        const compressedFile = new File([blob], file.name, { type: file.type });

        return {
          success: true,
          compressedFile,
          originalSize,
          compressedSize,
          compressionRatio: compressedSize / originalSize,
        };
      }

      // Reduce quality for next attempt
      currentQuality = Math.max(0.1, currentQuality - 0.15);
    }

    // If we couldn't compress enough, try resizing
    return await compressImageWithResize(file, maxFileSize, quality);
  } catch (error) {
    return {
      success: false,
      originalSize,
      compressedSize: 0,
      compressionRatio: 0,
      error: error instanceof Error ? error.message : "壓縮失敗",
    };
  }
}

/**
 * Compress image by resizing if quality reduction isn't enough
 */
async function compressImageWithResize(
  file: File,
  maxFileSize: number,
  quality: number
): Promise<CompressionResult> {
  try {
    const img = await loadImageFromFile(file);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("無法建立畫布上下文");
    }

    // Calculate new dimensions (reduce by 10% each time)
    let scale = 0.9;
    let attempts = 0;
    const maxResizeAttempts = 5;

    while (attempts < maxResizeAttempts) {
      const newWidth = Math.floor(img.width * scale);
      const newHeight = Math.floor(img.height * scale);

      canvas.width = newWidth;
      canvas.height = newHeight;

      // Draw resized image
      ctx.drawImage(img, 0, 0, newWidth, newHeight);

      // Convert to blob
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((result) => resolve(result!), file.type, quality);
      });

      if (blob.size <= maxFileSize) {
        const compressedFile = new File([blob], file.name, { type: file.type });

        return {
          success: true,
          compressedFile,
          originalSize: file.size,
          compressedSize: blob.size,
          compressionRatio: blob.size / file.size,
        };
      }

      scale *= 0.9;
      attempts++;
    }

    return {
      success: false,
      originalSize: file.size,
      compressedSize: 0,
      compressionRatio: 0,
      error: "無法將圖片壓縮到所需大小",
    };
  } catch (error) {
    return {
      success: false,
      originalSize: file.size,
      compressedSize: 0,
      compressionRatio: 0,
      error: error instanceof Error ? error.message : "壓縮失敗",
    };
  }
}

/**
 * Load image from file
 */
function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("無法載入圖片"));
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Get file size in human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Check if file needs compression
 */
export function needsCompression(file: File): boolean {
  return file.size > RICH_MENU_IMAGE_SPECS.MAX_FILE_SIZE;
}

/**
 * Get compression estimate
 */
export function getCompressionEstimate(originalSize: number): {
  needsCompression: boolean;
  estimatedRatio: number;
  estimatedSize: number;
} {
  const needs = originalSize > RICH_MENU_IMAGE_SPECS.MAX_FILE_SIZE;
  const estimatedRatio = needs ? 0.6 : 1; // Rough estimate
  const estimatedSize = Math.floor(originalSize * estimatedRatio);

  return {
    needsCompression: needs,
    estimatedRatio,
    estimatedSize,
  };
}

