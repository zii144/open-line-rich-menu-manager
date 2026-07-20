"use client";

import { useRef, useEffect, useState } from "react";
import { RichMenuArea, RichMenuSize, RichMenuBounds } from "@/types/line";

interface CanvasProps {
  imageUrl: string | null;
  size: RichMenuSize;
  areas: RichMenuArea[];
  selectedAreaIndex: number | null;
  onAreaSelect: (index: number | null) => void;
  onAreaCreate: (bounds: RichMenuBounds) => void;
  onAreaUpdate: (index: number, bounds: RichMenuBounds) => void;
}

export default function Canvas({
  imageUrl,
  size,
  areas,
  selectedAreaIndex,
  onAreaSelect,
  onAreaCreate,
  onAreaUpdate,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(
    null
  );
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [scale, setScale] = useState(1);

  // Load image when URL changes
  useEffect(() => {
    if (imageUrl) {
      const img = new Image();
      img.onload = () => setImage(img);
      img.src = imageUrl;
    } else {
      setImage(null);
    }
  }, [imageUrl]);

  // Calculate scale to fit canvas
  useEffect(() => {
    const calculateScale = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const maxWidth = canvas.parentElement?.clientWidth || 800;
      const maxHeight = 600;

      const scaleX = maxWidth / size.width;
      const scaleY = maxHeight / size.height;
      setScale(Math.min(scaleX, scaleY, 1));
    };

    calculateScale();
    window.addEventListener("resize", calculateScale);
    return () => window.removeEventListener("resize", calculateScale);
  }, [size]);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    canvas.width = size.width * scale;
    canvas.height = size.height * scale;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw image
    if (image) {
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    } else {
      // Draw placeholder
      ctx.fillStyle = "#f3f4f6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#9ca3af";
      ctx.font = "16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("上傳圖片開始編輯", canvas.width / 2, canvas.height / 2);
    }

    // Draw areas
    areas.forEach((area, index) => {
      const isSelected = index === selectedAreaIndex;
      const bounds = area.bounds;

      // Draw area rectangle
      ctx.strokeStyle = isSelected ? "#3b82f6" : "#10b981";
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.strokeRect(
        bounds.x * scale,
        bounds.y * scale,
        bounds.width * scale,
        bounds.height * scale
      );

      // Draw area fill
      ctx.fillStyle = isSelected
        ? "rgba(59, 130, 246, 0.1)"
        : "rgba(16, 185, 129, 0.1)";
      ctx.fillRect(
        bounds.x * scale,
        bounds.y * scale,
        bounds.width * scale,
        bounds.height * scale
      );

      // Draw area number
      ctx.fillStyle = isSelected ? "#3b82f6" : "#10b981";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        `${index + 1}`,
        (bounds.x + bounds.width / 2) * scale,
        (bounds.y + bounds.height / 2) * scale
      );
    });

    // Draw current drawing area
    if (isDrawing && dragStart) {
      const currentPos = dragStart;
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(currentPos.x * scale, currentPos.y * scale, 0, 0);
      ctx.setLineDash([]);
    }
  }, [image, size, scale, areas, selectedAreaIndex, isDrawing, dragStart]);

  const getCanvasCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement>
  ): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.round((e.clientX - rect.left) / scale),
      y: Math.round((e.clientY - rect.top) / scale),
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e);

    // Check if clicking on existing area
    const clickedAreaIndex = areas.findIndex((area) => {
      const bounds = area.bounds;
      return (
        coords.x >= bounds.x &&
        coords.x <= bounds.x + bounds.width &&
        coords.y >= bounds.y &&
        coords.y <= bounds.y + bounds.height
      );
    });

    if (clickedAreaIndex !== -1) {
      onAreaSelect(clickedAreaIndex);
      setIsDragging(true);
      setDragStart(coords);
    } else {
      // Start drawing new area
      onAreaSelect(null);
      setIsDrawing(true);
      setDragStart(coords);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragStart) return;

    const coords = getCanvasCoordinates(e);

    if (isDrawing) {
      // Update drawing preview
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Redraw everything (this will be handled by useEffect)
      // For now, just update dragStart to show preview
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragStart) return;

    const coords = getCanvasCoordinates(e);

    if (isDrawing) {
      // Create new area
      const bounds: RichMenuBounds = {
        x: Math.min(dragStart.x, coords.x),
        y: Math.min(dragStart.y, coords.y),
        width: Math.abs(coords.x - dragStart.x),
        height: Math.abs(coords.y - dragStart.y),
      };

      if (bounds.width > 10 && bounds.height > 10) {
        onAreaCreate(bounds);
      }
    }

    setIsDrawing(false);
    setIsDragging(false);
    setDragStart(null);
  };

  return (
    <div className="flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="border-2 border-gray-300 dark:border-gray-600 rounded-lg cursor-crosshair bg-white max-w-full"
      />
    </div>
  );
}
