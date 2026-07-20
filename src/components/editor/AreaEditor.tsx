"use client";

import { useState, useEffect } from "react";
import { RichMenuArea, RichMenuAction, RichMenuAlias } from "@/types/line";
import { ACTION_TYPE_LABELS } from "@/lib/constants";

interface AreaEditorProps {
  area: RichMenuArea;
  index: number;
  onUpdate: (area: RichMenuArea) => void;
  onDelete: () => void;
}

export default function AreaEditor({
  area,
  index,
  onUpdate,
  onDelete,
}: AreaEditorProps) {
  const [aliases, setAliases] = useState<RichMenuAlias[]>([]);
  const [loadingAliases, setLoadingAliases] = useState(false);

  useEffect(() => {
    // Fetch aliases when switching to richmenuswitch action type
    if (area.action.type === "richmenuswitch") {
      loadAliases();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area.action.type]);

  const loadAliases = async () => {
    setLoadingAliases(true);
    try {
      const response = await fetch("/api/richmenu-aliases");
      if (response.ok) {
        const data = await response.json();
        setAliases(data.aliases || []);
      }
    } catch (error) {
      console.error("Failed to load rich menu aliases:", error);
    } finally {
      setLoadingAliases(false);
    }
  };

  const updateAction = (updates: Partial<RichMenuAction>) => {
    onUpdate({
      ...area,
      action: { ...area.action, ...updates } as RichMenuAction,
    });
  };

  const updateBounds = (key: keyof typeof area.bounds, value: number) => {
    onUpdate({
      ...area,
      bounds: { ...area.bounds, [key]: value },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-gray-900 dark:text-white">
          區域 {index + 1}
        </h4>
        <button
          onClick={onDelete}
          className="text-red-600 hover:text-red-700 dark:text-red-400"
          aria-label="刪除區域"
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
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>

      {/* Bounds */}
      <div>
        <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          位置與大小
        </h5>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor={`bounds-x-${index}`}
              className="text-xs text-gray-600 dark:text-gray-400"
            >
              X
            </label>
            <input
              id={`bounds-x-${index}`}
              type="number"
              value={area.bounds.x}
              onChange={(e) => updateBounds("x", parseInt(e.target.value) || 0)}
              className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor={`bounds-y-${index}`}
              className="text-xs text-gray-600 dark:text-gray-400"
            >
              Y
            </label>
            <input
              id={`bounds-y-${index}`}
              type="number"
              value={area.bounds.y}
              onChange={(e) => updateBounds("y", parseInt(e.target.value) || 0)}
              className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor={`bounds-width-${index}`}
              className="text-xs text-gray-600 dark:text-gray-400"
            >
              寬度
            </label>
            <input
              id={`bounds-width-${index}`}
              type="number"
              value={area.bounds.width}
              onChange={(e) =>
                updateBounds("width", parseInt(e.target.value) || 0)
              }
              className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor={`bounds-height-${index}`}
              className="text-xs text-gray-600 dark:text-gray-400"
            >
              高度
            </label>
            <input
              id={`bounds-height-${index}`}
              type="number"
              value={area.bounds.height}
              onChange={(e) =>
                updateBounds("height", parseInt(e.target.value) || 0)
              }
              className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Action Type */}
      <div>
        <label
          htmlFor={`action-type-${index}`}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          動作類型
        </label>
        <select
          id={`action-type-${index}`}
          value={area.action.type}
          onChange={(e) =>
            onUpdate({
              ...area,
              action: { type: e.target.value } as RichMenuAction,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
        >
          {Object.entries(ACTION_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Action-specific fields */}
      {area.action.type === "uri" && (
        <div>
          <label
            htmlFor={`uri-${index}`}
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            網址
          </label>
          <input
            id={`uri-${index}`}
            type="url"
            value={area.action.uri || ""}
            onChange={(e) => updateAction({ uri: e.target.value })}
            placeholder="https://example.com"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
        </div>
      )}

      {area.action.type === "message" && (
        <div>
          <label
            htmlFor={`message-${index}`}
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            訊息文字
          </label>
          <textarea
            id={`message-${index}`}
            value={area.action.text || ""}
            onChange={(e) => updateAction({ text: e.target.value })}
            placeholder="輸入訊息文字"
            maxLength={300}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
          <p className="text-xs text-gray-500 mt-1">
            {(area.action.text || "").length}/300 字元
          </p>
        </div>
      )}

      {area.action.type === "postback" && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`postback-data-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              回傳資料 <span className="text-red-500">*</span>
            </label>
            <input
              id={`postback-data-${index}`}
              type="text"
              value={area.action.data || ""}
              onChange={(e) => updateAction({ data: e.target.value })}
              placeholder="action=buy&item=123"
              maxLength={300}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              此資料會傳送至您的 Webhook（最多 300 字元）
            </p>
          </div>
          <div>
            <label
              htmlFor={`postback-text-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              顯示文字（選填）
            </label>
            <input
              id={`postback-text-${index}`}
              type="text"
              value={area.action.displayText || ""}
              onChange={(e) => updateAction({ displayText: e.target.value })}
              placeholder="在聊天室顯示的文字"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              顯示在聊天記錄中的訊息文字，留空則不顯示任何訊息
            </p>
          </div>
          <div>
            <label
              htmlFor={`postback-input-option-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              輸入選項（選填）
            </label>
            <select
              id={`postback-input-option-${index}`}
              value={area.action.inputOption || ""}
              onChange={(e) =>
                updateAction({
                  inputOption:
                    e.target.value === ""
                      ? undefined
                      : (e.target.value as
                          | "closeRichMenu"
                          | "openRichMenu"
                          | "openKeyboard"
                          | "openVoice"),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">無</option>
              <option value="closeRichMenu">關閉圖文選單</option>
              <option value="openRichMenu">開啟圖文選單</option>
              <option value="openKeyboard">開啟鍵盤</option>
              <option value="openVoice">開啟語音輸入</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">執行此動作後的輸入模式</p>
          </div>
          <div>
            <label
              htmlFor={`postback-fill-in-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              預填文字（選填）
            </label>
            <input
              id={`postback-fill-in-${index}`}
              type="text"
              value={area.action.fillInText || ""}
              onChange={(e) => updateAction({ fillInText: e.target.value })}
              placeholder="預先填入的輸入文字"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              在輸入框中預先填入的文字
            </p>
          </div>
        </div>
      )}

      {area.action.type === "datetimepicker" && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`datetime-mode-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              模式 <span className="text-red-500">*</span>
            </label>
            <select
              id={`datetime-mode-${index}`}
              value={area.action.mode || "datetime"}
              onChange={(e) =>
                updateAction({
                  mode: e.target.value as "date" | "time" | "datetime",
                })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="date">日期</option>
              <option value="time">時間</option>
              <option value="datetime">日期時間</option>
            </select>
          </div>
          <div>
            <label
              htmlFor={`datetime-data-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              資料內容 <span className="text-red-500">*</span>
            </label>
            <input
              id={`datetime-data-${index}`}
              type="text"
              value={area.action.data || ""}
              onChange={(e) => updateAction({ data: e.target.value })}
              placeholder="datetime_data"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              識別符，用於在 Webhook 中識別此選擇器的資料
            </p>
          </div>
          <div>
            <label
              htmlFor={`datetime-initial-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              初始值（選填）
            </label>
            <input
              id={`datetime-initial-${index}`}
              type="datetime-local"
              value={area.action.initial || ""}
              onChange={(e) => updateAction({ initial: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              選擇器開啟時顯示的初始日期時間（ISO 8601 格式）
            </p>
          </div>
          <div>
            <label
              htmlFor={`datetime-min-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              最小值（選填）
            </label>
            <input
              id={`datetime-min-${index}`}
              type="datetime-local"
              value={area.action.min || ""}
              onChange={(e) => updateAction({ min: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              可選擇的最早日期時間，留空則無限制
            </p>
          </div>
          <div>
            <label
              htmlFor={`datetime-max-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              最大值（選填）
            </label>
            <input
              id={`datetime-max-${index}`}
              type="datetime-local"
              value={area.action.max || ""}
              onChange={(e) => updateAction({ max: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              可選擇的最晚日期時間，留空則無限制
            </p>
          </div>
        </div>
      )}

      {area.action.type === "richmenuswitch" && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`switch-label-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              標籤（選填）
            </label>
            <input
              id={`switch-label-${index}`}
              type="text"
              value={area.action.label || ""}
              onChange={(e) => updateAction({ label: e.target.value })}
              placeholder="顯示在區域上的文字"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              選單區域上顯示的文字標籤
            </p>
          </div>
          <div>
            <label
              htmlFor={`switch-alias-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              選單別名 ID <span className="text-red-500">*</span>
            </label>
            {loadingAliases ? (
              <div className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 text-gray-500">
                載入中...
              </div>
            ) : (
              <select
                id={`switch-alias-${index}`}
                value={area.action.richMenuAliasId || ""}
                onChange={(e) =>
                  updateAction({ richMenuAliasId: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">請選擇圖文選單別名</option>
                {aliases.map((alias) => (
                  <option
                    key={alias.richMenuAliasId}
                    value={alias.richMenuAliasId}
                  >
                    {alias.richMenuAliasId}
                  </option>
                ))}
              </select>
            )}
            <p className="text-xs text-gray-500 mt-1">
              切換至此圖文選單的別名 ID
            </p>
          </div>
          <div>
            <label
              htmlFor={`switch-data-${index}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              資料內容 <span className="text-red-500">*</span>
            </label>
            <input
              id={`switch-data-${index}`}
              type="text"
              value={area.action.data || ""}
              onChange={(e) => updateAction({ data: e.target.value })}
              placeholder="switch_data"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              此資料會傳送至您的 Webhook
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
