/**
 * Validation utilities for rich menu creation
 */

import {
  RICH_MENU_IMAGE_SPECS,
  RICH_MENU_AREA_SPECS,
  CHAT_BAR_TEXT_LIMITS,
  RICH_MENU_NAME_LIMITS,
  RICH_MENU_SIZES,
} from "./constants";
import {
  RichMenuArea,
  RichMenuSize,
  RichMenuBounds,
  RichMenuAction,
  PostbackAction,
  DatetimePickerAction,
} from "@/types/line";

/**
 * Validate image file
 */
export function validateImageFile(file: File): {
  valid: boolean;
  error?: string;
} {
  // Check file type
  if (
    !RICH_MENU_IMAGE_SPECS.ALLOWED_FORMATS.includes(
      file.type as "image/jpeg" | "image/png"
    )
  ) {
    return {
      valid: false,
      error: `檔案格式不正確。僅支援 ${RICH_MENU_IMAGE_SPECS.ALLOWED_EXTENSIONS.join(
        ", "
      )} 格式。`,
    };
  }

  // Check file size (allow up to 2MB for compression)
  if (file.size > RICH_MENU_IMAGE_SPECS.MAX_UPLOAD_SIZE) {
    return {
      valid: false,
      error: `檔案大小超過上傳上限 ${
        RICH_MENU_IMAGE_SPECS.MAX_UPLOAD_SIZE / 1024 / 1024
      } MB。系統會自動壓縮超過 ${
        RICH_MENU_IMAGE_SPECS.MAX_FILE_SIZE / 1024 / 1024
      } MB 的圖片。`,
    };
  }

  return { valid: true };
}

/**
 * Validate image dimensions
 */
export function validateImageDimensions(
  width: number,
  height: number
): { valid: boolean; error?: string } {
  const validSizes = Object.values(RICH_MENU_SIZES);
  const isValid = validSizes.some(
    (size) => size.width === width && size.height === height
  );

  if (!isValid) {
    const validSizesList = validSizes
      .map((size) => `${size.width}x${size.height}`)
      .join(", ");
    return {
      valid: false,
      error: `圖片尺寸不正確。有效尺寸為：${validSizesList}`,
    };
  }

  return { valid: true };
}

/**
 * Validate chat bar text
 */
export function validateChatBarText(text: string): {
  valid: boolean;
  error?: string;
} {
  if (text.length === 0) {
    return {
      valid: false,
      error: "選單列文字不可為空。",
    };
  }

  if (text.length > CHAT_BAR_TEXT_LIMITS.MAX_LENGTH) {
    return {
      valid: false,
      error: `選單列文字超過最大長度 ${CHAT_BAR_TEXT_LIMITS.MAX_LENGTH} 個字元。`,
    };
  }

  return { valid: true };
}

/**
 * Validate rich menu name
 */
export function validateRichMenuName(name: string): {
  valid: boolean;
  error?: string;
} {
  if (name.length === 0) {
    return {
      valid: false,
      error: "圖文選單名稱不可為空。",
    };
  }

  if (name.length > RICH_MENU_NAME_LIMITS.MAX_LENGTH) {
    return {
      valid: false,
      error: `圖文選單名稱超過最大長度 ${RICH_MENU_NAME_LIMITS.MAX_LENGTH} 個字元。`,
    };
  }

  return { valid: true };
}

/**
 * Check if two areas overlap
 */
export function doAreasOverlap(
  area1: RichMenuBounds,
  area2: RichMenuBounds
): boolean {
  return !(
    area1.x + area1.width <= area2.x ||
    area2.x + area2.width <= area1.x ||
    area1.y + area1.height <= area2.y ||
    area2.y + area2.height <= area1.y
  );
}

/**
 * Validate area bounds
 */
export function validateAreaBounds(
  bounds: RichMenuBounds,
  menuSize: RichMenuSize
): { valid: boolean; error?: string; warning?: string } {
  // Check if area is within menu bounds
  if (bounds.x < 0 || bounds.y < 0) {
    return {
      valid: false,
      error: "區域位置不可為負數。",
    };
  }

  if (bounds.x + bounds.width > menuSize.width) {
    return {
      valid: false,
      error: `區域超出選單寬度。位置: ${bounds.x}, 寬度: ${
        bounds.width
      }, 總寬度: ${bounds.x + bounds.width}, 選單寬度: ${menuSize.width}`,
    };
  }

  if (bounds.y + bounds.height > menuSize.height) {
    return {
      valid: false,
      error: `區域超出選單高度。位置: ${bounds.y}, 高度: ${
        bounds.height
      }, 總高度: ${bounds.y + bounds.height}, 選單高度: ${menuSize.height}`,
    };
  }

  // Check minimum area size (only if validation is enabled)
  if (RICH_MENU_AREA_SPECS.ENABLE_SIZE_VALIDATION) {
    const totalArea = menuSize.width * menuSize.height;
    const areaSize = bounds.width * bounds.height;
    const minAreaSize =
      (totalArea * RICH_MENU_AREA_SPECS.MIN_AREA_SIZE_PERCENTAGE) / 100;

    if (areaSize < minAreaSize) {
      return {
        valid: false,
        error: `區域太小。建議最小尺寸為選單的 ${RICH_MENU_AREA_SPECS.MIN_AREA_SIZE_PERCENTAGE}%。`,
      };
    }

    // Check if area is very small but still usable (warning only)
    const warningThreshold = (totalArea * 5) / 100; // 5% warning threshold
    if (areaSize < warningThreshold) {
      return {
        valid: true,
        warning: `區域較小 (${Math.round(
          (areaSize / totalArea) * 100
        )}%)，可能影響用戶體驗。`,
      };
    }
  }

  return { valid: true };
}

/**
 * Validate all areas
 */
export function validateAreas(
  areas: RichMenuArea[],
  menuSize: RichMenuSize
): { valid: boolean; error?: string; warnings?: string[] } {
  // Check maximum number of areas
  if (areas.length > RICH_MENU_AREA_SPECS.MAX_AREAS) {
    return {
      valid: false,
      error: `最多只能設定 ${RICH_MENU_AREA_SPECS.MAX_AREAS} 個區域。`,
    };
  }

  // Check if there's at least one area
  if (areas.length === 0) {
    return {
      valid: false,
      error: "至少需要設定一個可點擊區域。",
    };
  }

  // Validate each area
  const warnings: string[] = [];
  for (let i = 0; i < areas.length; i++) {
    const area = areas[i];

    // Validate bounds
    const boundsValidation = validateAreaBounds(area.bounds, menuSize);
    if (!boundsValidation.valid) {
      return {
        valid: false,
        error: `Area ${i + 1}: ${boundsValidation.error}`,
      };
    }

    // Collect warnings
    if (boundsValidation.warning) {
      warnings.push(`Area ${i + 1}: ${boundsValidation.warning}`);
    }

    // Check for overlaps with other areas
    for (let j = i + 1; j < areas.length; j++) {
      if (doAreasOverlap(area.bounds, areas[j].bounds)) {
        return {
          valid: false,
          error: `區域 ${i + 1} 與區域 ${j + 1} 重疊。`,
        };
      }
    }

    // Validate action
    const actionValidation = validateAction(area.action);
    if (!actionValidation.valid) {
      return {
        valid: false,
        error: `Area ${i + 1}: ${actionValidation.error}`,
      };
    }
  }

  return {
    valid: true,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * Validate action
 */
export function validateAction(action: unknown): {
  valid: boolean;
  error?: string;
} {
  if (!action || typeof action !== "object" || !("type" in action)) {
    return {
      valid: false,
      error: "必須選擇動作類型。",
    };
  }

  const actionObj = action as { type: string; [key: string]: unknown };
  switch (actionObj.type) {
    case "uri":
      if (!(actionObj.uri as string)) {
        return {
          valid: false,
          error: "開啟網址動作需要提供網址。",
        };
      }
      // Basic URL validation
      try {
        new URL(actionObj.uri as string);
      } catch {
        return {
          valid: false,
          error: "網址格式不正確。",
        };
      }
      break;

    case "message":
      if (!(actionObj.text as string)) {
        return {
          valid: false,
          error: "傳送訊息動作需要提供訊息文字。",
        };
      }
      if ((actionObj.text as string).length > 300) {
        return {
          valid: false,
          error: "訊息文字超過最大長度 300 個字元。",
        };
      }
      break;

    case "postback":
      if (!(actionObj.data as string)) {
        return {
          valid: false,
          error: "回傳資料動作需要提供資料內容。",
        };
      }
      if ((actionObj.data as string).length > 300) {
        return {
          valid: false,
          error: "回傳資料超過最大長度 300 個字元。",
        };
      }
      break;

    case "datetimepicker":
      if (!(actionObj.data as string)) {
        return {
          valid: false,
          error: "日期時間選擇器動作需要提供資料內容。",
        };
      }
      if (
        !(actionObj.mode as string) ||
        !["date", "time", "datetime"].includes(actionObj.mode as string)
      ) {
        return {
          valid: false,
          error: "必須選擇有效的模式（日期、時間或日期時間）。",
        };
      }
      break;

    case "richmenuswitch":
      if (!(actionObj.richMenuAliasId as string)) {
        return {
          valid: false,
          error: "切換圖文選單動作需要提供選單別名 ID。",
        };
      }
      if (!(actionObj.data as string)) {
        return {
          valid: false,
          error: "切換圖文選單動作需要提供資料內容。",
        };
      }
      break;

    default:
      return {
        valid: false,
        error: `未知的動作類型：${actionObj.type as string}`,
      };
  }

  return { valid: true };
}

/**
 * Clean action by removing empty optional fields
 * This ensures that undefined/empty values are not sent to the LINE API
 */
export function cleanAction(action: RichMenuAction): RichMenuAction {
  const cleaned = { ...action };

  // Remove empty optional fields from all actions
  if (
    "displayText" in cleaned &&
    (!cleaned.displayText || cleaned.displayText.trim() === "")
  ) {
    delete cleaned.displayText;
  }

  // Postback-specific optional fields
  if (cleaned.type === "postback") {
    const postbackAction = cleaned as PostbackAction;
    if (!postbackAction.inputOption || postbackAction.inputOption === "") {
      delete postbackAction.inputOption;
    }
    if (!postbackAction.fillInText || postbackAction.fillInText.trim() === "") {
      delete postbackAction.fillInText;
    }
    return postbackAction;
  }

  // Datetime picker specific optional fields
  if (cleaned.type === "datetimepicker") {
    const datetimeAction = cleaned as DatetimePickerAction;
    if (!datetimeAction.initial || datetimeAction.initial.trim() === "") {
      delete datetimeAction.initial;
    }
    if (!datetimeAction.min || datetimeAction.min.trim() === "") {
      delete datetimeAction.min;
    }
    if (!datetimeAction.max || datetimeAction.max.trim() === "") {
      delete datetimeAction.max;
    }
    return datetimeAction;
  }

  // Rich menu switch specific optional fields
  if (cleaned.type === "richmenuswitch") {
    const switchAction = cleaned;
    if (!switchAction.label || switchAction.label.trim() === "") {
      delete switchAction.label;
    }
    return switchAction;
  }

  return cleaned;
}

/**
 * Clean all areas by removing empty optional fields from actions
 */
export function cleanAreas(areas: RichMenuArea[]): RichMenuArea[] {
  return areas.map((area) => ({
    ...area,
    action: cleanAction(area.action),
  }));
}
