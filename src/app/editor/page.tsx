"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  RichMenuArea,
  RichMenuSize,
  RichMenuBounds,
  URIAction,
} from "@/types/line";
import { RICH_MENU_SIZES, DEFAULTS, AREA_TEMPLATES } from "@/lib/constants";
import {
  validateImageFile,
  validateAreas,
  validateChatBarText,
  validateRichMenuName,
  cleanAreas,
} from "@/lib/validators";
import { boundsPercentToPixels } from "@/utils/coordinates";
import Canvas from "@/components/editor/Canvas";
import AreaEditor from "@/components/editor/AreaEditor";
import Toast from "@/components/ui/Toast";
import {
  compressImage,
  needsCompression,
  getCompressionEstimate,
} from "@/utils/image-compression";
import CompressionProgress from "@/components/ui/CompressionProgress";

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

function EditorPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const richMenuId = searchParams?.get("id");

  const [menuName, setMenuName] = useState<string>(DEFAULTS.RICH_MENU_NAME);
  const [chatBarText, setChatBarText] = useState<string>(
    DEFAULTS.CHAT_BAR_TEXT
  );
  const [size, setSize] = useState<RichMenuSize>(RICH_MENU_SIZES.FULL_2500);
  const [selected, setSelected] = useState<boolean>(DEFAULTS.SELECTED);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [areas, setAreas] = useState<RichMenuArea[]>([]);
  const [selectedAreaIndex, setSelectedAreaIndex] = useState<number | null>(
    null
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionFile, setCompressionFile] = useState<File | null>(null);
  const [richMenuAliasId, setRichMenuAliasId] = useState<string>("");
  const [availableAliases, setAvailableAliases] = useState<
    Array<{ richMenuAliasId: string; richMenuId: string }>
  >([]);

  // Load existing rich menu if editing
  useEffect(() => {
    if (richMenuId) {
      loadRichMenu(richMenuId);
    }
    loadAvailableAliases();
  }, [richMenuId]);

  const loadAvailableAliases = async () => {
    try {
      const response = await fetch(`/api/richmenu-aliases`);
      if (response.ok) {
        const data = await response.json();
        setAvailableAliases(data.aliases || []);

        // If we're editing, find the current menu's alias
        if (richMenuId) {
          const currentAlias = (data.aliases || []).find(
            (alias: any) => alias.richMenuId === richMenuId
          );
          if (currentAlias) {
            setRichMenuAliasId(currentAlias.richMenuAliasId);
          }
        }
      }
    } catch (error) {
      console.error("Failed to load aliases:", error);
    }
  };

  const loadRichMenu = async (id: string) => {
    try {
      const response = await fetch(`/api/richmenu/${id}`);
      if (!response.ok) throw new Error("無法載入圖文選單");

      const menu = await response.json();
      setMenuName(menu.name);
      setChatBarText(menu.chatBarText);
      setSize(menu.size);
      setSelected(menu.selected);
      setAreas(menu.areas);
      setImageUrl(`/api/richmenu/${id}/image`);

      // Load the alias for this menu
      loadAvailableAliases();
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : "無法載入圖文選單",
        type: "error",
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setToast({ message: validation.error!, type: "error" });
      return;
    }

    // Check if compression is needed
    if (needsCompression(file)) {
      setCompressionFile(file);
      setIsCompressing(true);
      return;
    }

    // No compression needed, proceed normally
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImageUrl(url);
  };

  const handleCompressionComplete = (result: any) => {
    setIsCompressing(false);
    setCompressionFile(null);

    if (result.success && result.compressedFile) {
      setImageFile(result.compressedFile);
      const url = URL.createObjectURL(result.compressedFile);
      setImageUrl(url);

      setToast({
        message: `圖片已壓縮: ${Math.round(
          result.compressionRatio * 100
        )}% 原始大小`,
        type: "success",
      });
    } else {
      setToast({
        message: result.error || "圖片壓縮失敗",
        type: "error",
      });
    }
  };

  const handleCompressionCancel = () => {
    setIsCompressing(false);
    setCompressionFile(null);
  };

  const handleSizeChange = (sizeKey: keyof typeof RICH_MENU_SIZES) => {
    setSize(RICH_MENU_SIZES[sizeKey]);
    // Clear areas when size changes
    setAreas([]);
    setSelectedAreaIndex(null);
  };

  const handleAreaCreate = (bounds: RichMenuBounds) => {
    const newArea: RichMenuArea = {
      bounds,
      action: {
        type: "uri",
        uri: "https://example.com",
      } as URIAction,
    };
    setAreas([...areas, newArea]);
    setSelectedAreaIndex(areas.length);
  };

  const handleAreaUpdate = (index: number, area: RichMenuArea) => {
    const newAreas = [...areas];
    newAreas[index] = area;
    setAreas(newAreas);
  };

  const handleAreaDelete = (index: number) => {
    setAreas(areas.filter((_, i) => i !== index));
    setSelectedAreaIndex(null);
  };

  const applyTemplate = (templateKey: keyof typeof AREA_TEMPLATES) => {
    const template = AREA_TEMPLATES[templateKey];
    const newAreas: RichMenuArea[] = template.layout.map((layout) => ({
      bounds: boundsPercentToPixels(layout, size),
      action: {
        type: "uri",
        uri: "https://example.com",
      } as URIAction,
    }));
    setAreas(newAreas);
    setSelectedAreaIndex(null);
  };

  const handlePublish = async () => {
    // Validate
    const nameValidation = validateRichMenuName(menuName);
    if (!nameValidation.valid) {
      setToast({ message: nameValidation.error!, type: "error" });
      return;
    }

    const chatBarValidation = validateChatBarText(chatBarText);
    if (!chatBarValidation.valid) {
      setToast({ message: chatBarValidation.error!, type: "error" });
      return;
    }

    const areasValidation = validateAreas(areas, size);
    if (!areasValidation.valid) {
      setToast({ message: areasValidation.error!, type: "error" });
      return;
    }

    if (!imageFile && !richMenuId) {
      setToast({ message: "請上傳圖片", type: "error" });
      return;
    }

    setIsPublishing(true);

    try {
      // Clean areas to remove empty optional fields before sending to API
      const cleanedAreas = cleanAreas(areas);

      // Create or update rich menu
      const richMenuData = {
        size,
        selected,
        name: menuName,
        chatBarText,
        areas: cleanedAreas,
      };

      let menuId = richMenuId;

      if (!richMenuId) {
        // Create new rich menu
        const createResponse = await fetch("/api/richmenu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(richMenuData),
        });

        if (!createResponse.ok) throw new Error("無法建立圖文選單");

        const { richMenuId: newId } = await createResponse.json();
        menuId = newId;
      } else {
        // Update existing rich menu
        const updateResponse = await fetch(`/api/richmenu/${richMenuId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(richMenuData),
        });

        if (!updateResponse.ok) throw new Error("無法更新圖文選單");

        const { richMenuId: updatedId } = await updateResponse.json();
        menuId = updatedId;
      }

      // Upload new image if there's one
      if (imageFile && menuId) {
        const formData = new FormData();
        formData.append("image", imageFile);

        const uploadResponse = await fetch(`/api/richmenu/${menuId}/image`, {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) throw new Error("無法上傳圖片");
      }
      // Note: If updating without new image, the existing image is automatically preserved
      // by the PUT endpoint which downloads and re-uploads the existing image

      let aliasError = false;

      // Create or update the alias if one is specified
      if (richMenuAliasId.trim() && menuId) {
        try {
          if (!richMenuId) {
            // For new menus, create the alias
            const response = await fetch("/api/richmenu-aliases", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                richMenuAliasId: richMenuAliasId.trim(),
                richMenuId: menuId,
              }),
            });
            if (!response.ok) {
              throw new Error("Failed to create alias");
            }
          } else {
            // For updates, fetch fresh aliases to check current state
            const aliasesResponse = await fetch("/api/richmenu-aliases");
            let currentAliases: Array<{
              richMenuAliasId: string;
              richMenuId: string;
            }> = [];
            if (aliasesResponse.ok) {
              const aliasesData = await aliasesResponse.json();
              currentAliases = aliasesData.aliases || [];
            }

            // Check if this specific alias ID already exists (could be pointing to any menu)
            const aliasWithThisId = currentAliases.find(
              (a) => a.richMenuAliasId === richMenuAliasId.trim()
            );

            // Check if the new menu already has an alias
            const existingAliasForNewMenu = currentAliases.find(
              (a) => a.richMenuId === menuId
            );

            if (!aliasWithThisId && !existingAliasForNewMenu) {
              // No alias with this ID exists, and new menu doesn't have an alias - create new one
              const response = await fetch("/api/richmenu-aliases", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  richMenuAliasId: richMenuAliasId.trim(),
                  richMenuId: menuId,
                }),
              });
              if (!response.ok) {
                throw new Error("Failed to create alias");
              }
            } else if (
              aliasWithThisId &&
              aliasWithThisId.richMenuId !== menuId
            ) {
              // Alias ID exists but points to different menu - delete old and create new
              await fetch(
                `/api/richmenu-aliases/${aliasWithThisId.richMenuAliasId}`,
                {
                  method: "DELETE",
                }
              );
              const response = await fetch("/api/richmenu-aliases", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  richMenuAliasId: richMenuAliasId.trim(),
                  richMenuId: menuId,
                }),
              });
              if (!response.ok) {
                throw new Error("Failed to update alias");
              }
            } else if (
              existingAliasForNewMenu &&
              existingAliasForNewMenu.richMenuAliasId !== richMenuAliasId.trim()
            ) {
              // New menu has different alias ID - change it
              await fetch(
                `/api/richmenu-aliases/${existingAliasForNewMenu.richMenuAliasId}`,
                {
                  method: "DELETE",
                }
              );
              const response = await fetch("/api/richmenu-aliases", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  richMenuAliasId: richMenuAliasId.trim(),
                  richMenuId: menuId,
                }),
              });
              if (!response.ok) {
                throw new Error("Failed to update alias");
              }
            }
            // Otherwise, alias is already correctly set up
          }
        } catch (error) {
          aliasError = true;
          console.error("Failed to manage alias:", error);
          setToast({
            message: "圖文選單已保存，但別名設定可能未完成。請檢查並重試。",
            type: "warning",
          });
        }
      }

      if (!aliasError) {
        setToast({
          message: richMenuId ? "圖文選單更新成功！" : "圖文選單發布成功！",
          type: "success",
        });
      }

      setTimeout(() => {
        router.push("/library");
      }, 1500);
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : "無法發布圖文選單",
        type: "error",
      });
    } finally {
      setIsPublishing(false);
    }
  };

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

      {/* Compression Progress Modal */}
      {isCompressing && compressionFile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <CompressionProgress
            file={compressionFile}
            onComplete={handleCompressionComplete}
            onCancel={handleCompressionCancel}
          />
        </div>
      )}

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
                  圖文選單編輯器
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {menuName}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handlePublish}
                disabled={isPublishing}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPublishing ? "發布中..." : richMenuId ? "更新" : "發布"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex h-[calc(100vh-73px)]">
        {/* Left Sidebar - Properties */}
        <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Menu Settings */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                選單設定
              </h3>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="menuName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    選單名稱
                  </label>
                  <input
                    id="menuName"
                    type="text"
                    value={menuName}
                    onChange={(e) => setMenuName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    maxLength={300}
                  />
                </div>
                <div>
                  <label
                    htmlFor="chatBarText"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    選單列文字
                  </label>
                  <input
                    id="chatBarText"
                    type="text"
                    value={chatBarText}
                    onChange={(e) => setChatBarText(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    maxLength={14}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {chatBarText.length}/14 字元
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="menuSize"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    選單尺寸
                  </label>
                  <select
                    id="menuSize"
                    value={Object.keys(RICH_MENU_SIZES).find(
                      (key) =>
                        RICH_MENU_SIZES[key as keyof typeof RICH_MENU_SIZES]
                          .width === size.width &&
                        RICH_MENU_SIZES[key as keyof typeof RICH_MENU_SIZES]
                          .height === size.height
                    )}
                    onChange={(e) =>
                      handleSizeChange(
                        e.target.value as keyof typeof RICH_MENU_SIZES
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    {Object.entries(RICH_MENU_SIZES).map(([key, value]) => (
                      <option key={key} value={key}>
                        {value.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="richMenuAliasId"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    選單別名 ID
                  </label>
                  <input
                    id="richMenuAliasId"
                    type="text"
                    value={richMenuAliasId}
                    onChange={(e) => setRichMenuAliasId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="my-menu-alias"
                    maxLength={50}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    用於 richmenuswitch 動作的別名
                  </p>
                  {availableAliases.length > 0 && (
                    <div className="mt-2">
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        現有別名參考
                      </label>
                      <select
                        aria-label="選擇現有別名"
                        onChange={(e) => {
                          if (e.target.value) {
                            setRichMenuAliasId(e.target.value);
                          }
                        }}
                        className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">選擇現有別名...</option>
                        {availableAliases.map((alias) => (
                          <option
                            key={alias.richMenuAliasId}
                            value={alias.richMenuAliasId}
                          >
                            {alias.richMenuAliasId} → {alias.richMenuId}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                選單圖片
              </h3>
              <label className="block border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer">
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <svg
                  className="w-12 h-12 text-gray-400 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {imageFile ? imageFile.name : "點擊上傳或拖放圖片"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  PNG 或 JPG（最大 2MB，系統會自動壓縮至 1MB）
                </p>
              </label>
            </div>

            {/* Area Templates */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                快速範本
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(AREA_TEMPLATES).map(([key, template]) => (
                  <button
                    key={key}
                    onClick={() =>
                      applyTemplate(key as keyof typeof AREA_TEMPLATES)
                    }
                    className="p-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
                  >
                    {template.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center - Canvas */}
        <div className="flex-1 overflow-auto">
          <Canvas
            imageUrl={imageUrl}
            size={size}
            areas={areas}
            selectedAreaIndex={selectedAreaIndex}
            onAreaSelect={setSelectedAreaIndex}
            onAreaCreate={handleAreaCreate}
            onAreaUpdate={(index, bounds) => {
              const newAreas = [...areas];
              newAreas[index] = { ...newAreas[index], bounds };
              setAreas(newAreas);
            }}
          />

          {/* Chat Bar Preview */}
          <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="max-w-md mx-auto">
              <div className="bg-gray-100 dark:bg-gray-600 rounded px-4 py-2 text-center text-sm font-medium">
                {chatBarText}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Area Editor */}
        <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              可點擊區域 ({areas.length}/20)
            </h3>
            {selectedAreaIndex !== null && areas[selectedAreaIndex] ? (
              <AreaEditor
                area={areas[selectedAreaIndex]}
                index={selectedAreaIndex}
                onUpdate={(area) => handleAreaUpdate(selectedAreaIndex, area)}
                onDelete={() => handleAreaDelete(selectedAreaIndex)}
              />
            ) : (
              <div className="text-center py-12 text-gray-500">
                <svg
                  className="w-12 h-12 mx-auto mb-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                  />
                </svg>
                <p className="text-sm">
                  在畫布上點擊建立區域
                  <br />
                  或選擇現有區域進行編輯
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <EditorPageContent />
    </Suspense>
  );
}
