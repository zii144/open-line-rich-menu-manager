"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RichMenuResponse } from "@/types/line";
import MenuCard from "@/components/library/MenuCard";
import Toast from "@/components/ui/Toast";

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

export default function LibraryPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [richMenus, setRichMenus] = useState<RichMenuResponse[]>([]);
  const [defaultRichMenuId, setDefaultRichMenuId] = useState<string | null>(
    null
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const [aliases, setAliases] = useState<
    Array<{ richMenuAliasId: string; richMenuId: string }>
  >([]);

  const fetchRichMenus = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/richmenu");

      if (!response.ok) {
        throw new Error("無法取得圖文選單");
      }

      const data = await response.json();
      setRichMenus(data.richmenus || []);
      setDefaultRichMenuId(data.defaultRichMenuId || null);

      // Also fetch aliases
      try {
        const aliasesResponse = await fetch("/api/richmenu-aliases");
        if (aliasesResponse.ok) {
          const aliasesData = await aliasesResponse.json();
          setAliases(aliasesData.aliases || []);
        }
      } catch (error) {
        console.error("Failed to load aliases:", error);
      }
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : "無法載入圖文選單",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRichMenus();
  }, []);

  const handleDelete = async (richMenuId: string) => {
    try {
      const response = await fetch(`/api/richmenu/${richMenuId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("無法刪除圖文選單");
      }

      setToast({
        message: "圖文選單已成功刪除",
        type: "success",
      });

      // Refresh the list
      await fetchRichMenus();
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : "無法刪除圖文選單",
        type: "error",
      });
    }
  };

  const handleSetDefault = async (richMenuId: string) => {
    try {
      const response = await fetch("/api/richmenu/default", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ richMenuId }),
      });

      if (!response.ok) {
        throw new Error("無法設定預設圖文選單");
      }

      setToast({
        message: "預設圖文選單已成功更新",
        type: "success",
      });

      // Refresh the list
      await fetchRichMenus();
    } catch (error) {
      setToast({
        message:
          error instanceof Error ? error.message : "無法設定預設圖文選單",
        type: "error",
      });
    }
  };

  const handleEdit = (richMenuId: string) => {
    router.push(`/editor?id=${richMenuId}`);
  };

  const activeCount = richMenus.filter((m) => m.selected).length;
  const defaultMenu = richMenus.find((m) => m.richMenuId === defaultRichMenuId);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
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
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  圖文選單庫
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  管理您的 LINE 圖文選單
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/quota"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <svg
                  className="w-5 h-5"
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
                <span>配額儀表板</span>
              </Link>
              <Link
                href="/editor"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span>新增選單</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      選單總數
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {richMenus.length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-blue-600 dark:text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 10h16M4 14h16M4 18h16"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      啟用中
                    </p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {activeCount}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-green-600 dark:text-green-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      預設選單
                    </p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                      {defaultMenu?.name || "無"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-purple-600 dark:text-purple-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Rich Menu Grid */}
            {richMenus.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 10h16M4 14h16M4 18h16"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    尚無圖文選單
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    建立您的第一個圖文選單開始使用
                  </p>
                  <Link
                    href="/editor"
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    建立圖文選單
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {richMenus.map((menu) => {
                  const menuAlias = aliases.find(
                    (a) => a.richMenuId === menu.richMenuId
                  );
                  return (
                    <MenuCard
                      key={menu.richMenuId}
                      menu={menu}
                      isDefault={menu.richMenuId === defaultRichMenuId}
                      aliasId={menuAlias?.richMenuAliasId}
                      onDelete={handleDelete}
                      onSetDefault={handleSetDefault}
                      onEdit={handleEdit}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
