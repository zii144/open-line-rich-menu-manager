"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MessageQuota, MessageConsumption, DeliveryStats } from "@/types/line";

interface QuotaData {
  quota: MessageQuota;
  consumption: MessageConsumption;
}

interface DeliveryData {
  date: string;
  replyStats: DeliveryStats;
  pushStats: DeliveryStats;
  multicastStats: DeliveryStats;
  broadcastStats: DeliveryStats;
}

export default function QuotaDashboard() {
  const [quotaData, setQuotaData] = useState<QuotaData | null>(null);
  const [deliveryData, setDeliveryData] = useState<DeliveryData | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Format today's date as YYYYMMDD
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}${month}${day}`;
  };

  // Initialize with yesterday's date (today's stats are usually unready)
  useEffect(() => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateString = formatDate(yesterday);
    setSelectedDate(dateString);
  }, []);

  // Fetch quota data
  useEffect(() => {
    const fetchQuotaData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/quota");
        if (!response.ok) {
          throw new Error("Failed to fetch quota data");
        }
        const data = await response.json();
        setQuotaData(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuotaData();
  }, []);

  // Fetch delivery data when date changes
  useEffect(() => {
    if (!selectedDate) return;

    const fetchDeliveryData = async () => {
      try {
        const response = await fetch(
          `/api/delivery-stats?date=${selectedDate}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch delivery stats");
        }
        const data = await response.json();
        setDeliveryData(data);
      } catch (error) {
        console.error("Failed to fetch delivery stats:", error);
        setDeliveryData(null);
      }
    };

    fetchDeliveryData();
  }, [selectedDate]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputDate = e.target.value;
    if (inputDate) {
      // Convert YYYY-MM-DD to YYYYMMDD
      const formattedDate = inputDate.replace(/-/g, "");
      setSelectedDate(formattedDate);
    }
  };

  const formatDisplayDate = (dateStr: string): string => {
    if (dateStr.length === 8) {
      const year = dateStr.substring(0, 4);
      const month = dateStr.substring(4, 6);
      const day = dateStr.substring(6, 8);
      return `${year}-${month}-${day}`;
    }
    return dateStr;
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "ready":
        return "text-green-600 bg-green-100";
      case "unready":
        return "text-yellow-600 bg-yellow-100";
      case "out_of_service":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case "ready":
        return "就緒";
      case "unready":
        return "處理中";
      case "out_of_service":
        return "服務停止";
      default:
        return "未知";
    }
  };

  const getUsagePercentage = (used: number, total: number): number => {
    return Math.min((used / total) * 100, 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">載入中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            載入失敗
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            重新載入
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/library"
                className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  訊息配額儀表板
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  LINE Messaging API 使用統計
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Date Selector */}
        <div className="mb-8">
          <label
            htmlFor="date-selector"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            選擇日期
          </label>
          <input
            id="date-selector"
            type="date"
            value={formatDisplayDate(selectedDate)}
            onChange={handleDateChange}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
          <p className="text-xs text-gray-500 mt-1">
            選擇要查看訊息傳送統計的日期（今天或最近的日期可能顯示「處理中」）
          </p>
        </div>

        {/* Quota Overview */}
        {quotaData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Monthly Quota */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                本月配額限制
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    配額類型
                  </span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      quotaData.quota.type === "limited"
                        ? "text-blue-600 bg-blue-100"
                        : "text-gray-600 bg-gray-100"
                    }`}
                  >
                    {quotaData.quota.type === "limited" ? "有限制" : "無限制"}
                  </span>
                </div>
                {quotaData.quota.value && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      配額數量
                    </span>
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                      {quotaData.quota.value.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Monthly Usage */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                本月使用量
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    總使用量
                  </span>
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">
                    {quotaData.consumption.totalUsage.toLocaleString()}
                  </span>
                </div>
                {quotaData.quota.value && (
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${getUsagePercentage(
                          quotaData.consumption.totalUsage,
                          quotaData.quota.value
                        )}%`,
                      }}
                    ></div>
                  </div>
                )}
                {quotaData.quota.value && (
                  <div className="text-xs text-gray-500 text-center">
                    {Math.round(
                      getUsagePercentage(
                        quotaData.consumption.totalUsage,
                        quotaData.quota.value
                      )
                    )}
                    % 已使用
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Delivery Statistics */}
        {deliveryData && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                訊息傳送統計 - {formatDisplayDate(deliveryData.date)}
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Reply Messages */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-2">
                    {deliveryData.replyStats.success?.toLocaleString() || "—"}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    回覆訊息
                  </div>
                  <div
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                      deliveryData.replyStats.status
                    )}`}
                  >
                    {getStatusText(deliveryData.replyStats.status)}
                  </div>
                </div>

                {/* Push Messages */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {deliveryData.pushStats.success?.toLocaleString() || "—"}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    推播訊息
                  </div>
                  <div
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                      deliveryData.pushStats.status
                    )}`}
                  >
                    {getStatusText(deliveryData.pushStats.status)}
                  </div>
                </div>

                {/* Multicast Messages */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-2">
                    {deliveryData.multicastStats.success?.toLocaleString() ||
                      "—"}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    多播訊息
                  </div>
                  <div
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                      deliveryData.multicastStats.status
                    )}`}
                  >
                    {getStatusText(deliveryData.multicastStats.status)}
                  </div>
                </div>

                {/* Broadcast Messages */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600 mb-2">
                    {deliveryData.broadcastStats.success?.toLocaleString() ||
                      "—"}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    廣播訊息
                  </div>
                  <div
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                      deliveryData.broadcastStats.status
                    )}`}
                  >
                    {getStatusText(deliveryData.broadcastStats.status)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* No Data Message */}
        {!deliveryData && selectedDate && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-12 h-12 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              無資料
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              所選日期 {formatDisplayDate(selectedDate)} 沒有訊息傳送統計資料
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
