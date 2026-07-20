/**
 * Coordinate and area calculation utilities
 */

import { RichMenuBounds, RichMenuSize } from "@/types/line";

/**
 * Convert percentage to pixels
 */
export function percentToPixels(percent: number, total: number): number {
  return Math.round((percent / 100) * total);
}

/**
 * Convert pixels to percentage
 */
export function pixelsToPercent(pixels: number, total: number): number {
  return (pixels / total) * 100;
}

/**
 * Convert area bounds from percentage to pixels
 */
export function boundsPercentToPixels(
  bounds: { x: number; y: number; widthPercent: number; heightPercent: number },
  size: RichMenuSize
): RichMenuBounds {
  const x = percentToPixels(bounds.x, size.width);
  const y = percentToPixels(bounds.y, size.height);
  const width = percentToPixels(bounds.widthPercent, size.width);
  const height = percentToPixels(bounds.heightPercent, size.height);

  // Ensure bounds don't exceed menu dimensions due to rounding
  const maxX = Math.min(x + width, size.width);
  const maxY = Math.min(y + height, size.height);

  return {
    x,
    y,
    width: maxX - x,
    height: maxY - y,
  };
}

/**
 * Convert area bounds from pixels to percentage
 */
export function boundsPixelsToPercent(
  bounds: RichMenuBounds,
  size: RichMenuSize
): { x: number; y: number; widthPercent: number; heightPercent: number } {
  return {
    x: pixelsToPercent(bounds.x, size.width),
    y: pixelsToPercent(bounds.y, size.height),
    widthPercent: pixelsToPercent(bounds.width, size.width),
    heightPercent: pixelsToPercent(bounds.height, size.height),
  };
}

/**
 * Snap value to grid
 */
export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Clamp value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculate area from two points
 */
export function calculateAreaBounds(
  startX: number,
  startY: number,
  endX: number,
  endY: number
): RichMenuBounds {
  const x = Math.min(startX, endX);
  const y = Math.min(startY, endY);
  const width = Math.abs(endX - startX);
  const height = Math.abs(endY - startY);

  return { x, y, width, height };
}

/**
 * Check if point is inside bounds
 */
export function isPointInBounds(
  x: number,
  y: number,
  bounds: RichMenuBounds
): boolean {
  return (
    x >= bounds.x &&
    x <= bounds.x + bounds.width &&
    y >= bounds.y &&
    y <= bounds.y + bounds.height
  );
}

/**
 * Scale coordinates
 */
export function scaleCoordinates(
  x: number,
  y: number,
  fromSize: RichMenuSize,
  toSize: RichMenuSize
): { x: number; y: number } {
  return {
    x: (x / fromSize.width) * toSize.width,
    y: (y / fromSize.height) * toSize.height,
  };
}

/**
 * Scale bounds
 */
export function scaleBounds(
  bounds: RichMenuBounds,
  fromSize: RichMenuSize,
  toSize: RichMenuSize
): RichMenuBounds {
  const scaleX = toSize.width / fromSize.width;
  const scaleY = toSize.height / fromSize.height;

  return {
    x: Math.round(bounds.x * scaleX),
    y: Math.round(bounds.y * scaleY),
    width: Math.round(bounds.width * scaleX),
    height: Math.round(bounds.height * scaleY),
  };
}
