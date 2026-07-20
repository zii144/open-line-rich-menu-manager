"use client";

import { useState, useEffect } from "react";
import {
  compressImage,
  CompressionResult,
  formatFileSize,
} from "@/utils/image-compression";

interface CompressionProgressProps {
  file: File;
  onComplete: (result: CompressionResult) => void;
  onCancel: () => void;
}

export default function CompressionProgress({
  file,
  onComplete,
  onCancel,
}: CompressionProgressProps) {
  const [progress, setProgress] = useState(0);
  const [currentAttempt, setCurrentAttempt] = useState(0);
  const [currentQuality, setCurrentQuality] = useState(0.8);
  const [isCompressing, setIsCompressing] = useState(false);
  const [result, setResult] = useState<CompressionResult | null>(null);

  useEffect(() => {
    startCompression();
  }, []);

  const startCompression = async () => {
    setIsCompressing(true);

    try {
      const compressionResult = await compressImage(file, {
        onProgress: (attempt, quality) => {
          setCurrentAttempt(attempt);
          setCurrentQuality(quality);
          setProgress((attempt / 5) * 100);
        },
      });

      setResult(compressionResult);
      setIsCompressing(false);
      onComplete(compressionResult);
    } catch (error) {
      const errorResult: CompressionResult = {
        success: false,
        originalSize: file.size,
        compressedSize: 0,
        compressionRatio: 0,
        error: error instanceof Error ? error.message : "壓縮失敗",
      };
      setResult(errorResult);
      setIsCompressing(false);
      onComplete(errorResult);
    }
  };

  if (result) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 max-w-md mx-auto">
        <div className="text-center">
          {result.success ? (
            <>
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-green-600 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                壓縮完成
              </h3>
              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>原始大小:</span>
                  <span>{formatFileSize(result.originalSize)}</span>
                </div>
                <div className="flex justify-between">
                  <span>壓縮後大小:</span>
                  <span>{formatFileSize(result.compressedSize)}</span>
                </div>
                <div className="flex justify-between">
                  <span>壓縮比例:</span>
                  <span>{Math.round(result.compressionRatio * 100)}%</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-red-600 dark:text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                壓縮失敗
              </h3>
              <p className="text-sm text-red-600 dark:text-red-400 mb-4">
                {result.error}
              </p>
            </>
          )}
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            關閉
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className={`w-8 h-8 text-blue-600 dark:text-blue-400 ${
              isCompressing ? "animate-spin" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          正在壓縮圖片
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          檔案大小: {formatFileSize(file.size)}
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Progress Details */}
        <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
          <div>嘗試次數: {currentAttempt}/5</div>
          <div>品質設定: {Math.round(currentQuality * 100)}%</div>
        </div>

        <button
          onClick={onCancel}
          disabled={isCompressing}
          className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          取消
        </button>
      </div>
    </div>
  );
}

