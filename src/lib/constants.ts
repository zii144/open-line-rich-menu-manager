/**
 * LINE Messaging API Constants
 * Based on official LINE documentation
 */

/**
 * LINE API Endpoints
 */
export const LINE_API_ENDPOINTS = {
  BASE_URL: "https://api.line.me/v2/bot",
  DATA_URL: "https://api-data.line.me/v2/bot",

  // Rich Menu endpoints
  CREATE_RICH_MENU: "/richmenu",
  GET_RICH_MENU: (richMenuId: string) => `/richmenu/${richMenuId}`,
  DELETE_RICH_MENU: (richMenuId: string) => `/richmenu/${richMenuId}`,
  LIST_RICH_MENUS: "/richmenu/list",
  UPLOAD_RICH_MENU_IMAGE: (richMenuId: string) =>
    `/richmenu/${richMenuId}/content`,
  DOWNLOAD_RICH_MENU_IMAGE: (richMenuId: string) =>
    `/richmenu/${richMenuId}/content`,

  // Default rich menu
  SET_DEFAULT_RICH_MENU: (richMenuId: string) =>
    `/user/all/richmenu/${richMenuId}`,
  GET_DEFAULT_RICH_MENU: "/user/all/richmenu",
  CANCEL_DEFAULT_RICH_MENU: "/user/all/richmenu",

  // Per-user rich menu
  LINK_USER_RICH_MENU: (userId: string, richMenuId: string) =>
    `/user/${userId}/richmenu/${richMenuId}`,
  UNLINK_USER_RICH_MENU: (userId: string) => `/user/${userId}/richmenu`,
  GET_USER_RICH_MENU: (userId: string) => `/user/${userId}/richmenu`,

  // Rich menu alias
  CREATE_RICH_MENU_ALIAS: "/richmenu/alias",
  DELETE_RICH_MENU_ALIAS: (richMenuAliasId: string) =>
    `/richmenu/alias/${richMenuAliasId}`,
  UPDATE_RICH_MENU_ALIAS: (richMenuAliasId: string) =>
    `/richmenu/alias/${richMenuAliasId}`,
  GET_RICH_MENU_ALIAS: (richMenuAliasId: string) =>
    `/richmenu/alias/${richMenuAliasId}`,
  LIST_RICH_MENU_ALIASES: "/richmenu/alias/list",

  // Message quota and delivery
  MESSAGE_QUOTA: "/message/quota",
  MESSAGE_CONSUMPTION: "/message/quota/consumption",
  REPLY_DELIVERY: "/message/delivery/reply",
  PUSH_DELIVERY: "/message/delivery/push",
  MULTICAST_DELIVERY: "/message/delivery/multicast",
  BROADCAST_DELIVERY: "/message/delivery/broadcast",
} as const;

/**
 * Rich Menu Image Specifications
 */
export const RICH_MENU_IMAGE_SPECS = {
  MAX_FILE_SIZE: 1024 * 1024, // 1 MB in bytes (LINE API limit)
  MAX_UPLOAD_SIZE: 2 * 1024 * 1024, // 2 MB in bytes (our upload limit before compression)
  ALLOWED_FORMATS: ["image/jpeg", "image/png"],
  ALLOWED_EXTENSIONS: [".jpg", ".jpeg", ".png"],
  COMPRESSION_QUALITY: 0.8, // JPEG compression quality (0-1)
  MAX_COMPRESSION_ATTEMPTS: 5, // Maximum compression attempts
} as const;

/**
 * Rich Menu Size Specifications
 */
export const RICH_MENU_SIZES = {
  FULL_2500: {
    width: 2500,
    height: 1686,
    label: "Full (2500x1686)",
    aspectRatio: "full" as const,
  },
  FULL_1200: {
    width: 1200,
    height: 810,
    label: "Full (1200x810)",
    aspectRatio: "full" as const,
  },
  FULL_1040: {
    width: 1040,
    height: 585,
    label: "Full (1040x585)",
    aspectRatio: "full" as const,
  },
  HALF_2500: {
    width: 2500,
    height: 843,
    label: "Half (2500x843)",
    aspectRatio: "half" as const,
  },
  HALF_1200: {
    width: 1200,
    height: 405,
    label: "Half (1200x405)",
    aspectRatio: "half" as const,
  },
} as const;

/**
 * Rich Menu Area Specifications
 */
export const RICH_MENU_AREA_SPECS = {
  MAX_AREAS: 20,
  MIN_AREA_SIZE_PERCENTAGE: 3, // 3% of total image area (more lenient than LINE's 10%)
  ENABLE_SIZE_VALIDATION: true, // Set to false to disable area size validation completely
} as const;

/**
 * Action Type Labels
 */
export const ACTION_TYPE_LABELS = {
  uri: "開啟網址",
  message: "傳送訊息",
  postback: "回傳資料",
  datetimepicker: "日期時間選擇器",
  richmenuswitch: "切換圖文選單",
} as const;

/**
 * Predefined Area Templates
 */
export const AREA_TEMPLATES = {
  // 2 columns
  TWO_COLUMNS: {
    name: "2 欄",
    layout: [
      { x: 0, y: 0, widthPercent: 50, heightPercent: 100 },
      { x: 50, y: 0, widthPercent: 50, heightPercent: 100 },
    ],
  },
  // 3 columns
  THREE_COLUMNS: {
    name: "3 欄",
    layout: [
      { x: 0, y: 0, widthPercent: 33.333, heightPercent: 100 },
      { x: 33.333, y: 0, widthPercent: 33.333, heightPercent: 100 },
      { x: 66.666, y: 0, widthPercent: 33.333, heightPercent: 100 },
    ],
  },
  // 2x2 grid
  GRID_2X2: {
    name: "2x2 網格",
    layout: [
      { x: 0, y: 0, widthPercent: 50, heightPercent: 50 },
      { x: 50, y: 0, widthPercent: 50, heightPercent: 50 },
      { x: 0, y: 50, widthPercent: 50, heightPercent: 50 },
      { x: 50, y: 50, widthPercent: 50, heightPercent: 50 },
    ],
  },
  // 3x2 grid
  GRID_3X2: {
    name: "3x2 網格",
    layout: [
      { x: 0, y: 0, widthPercent: 33.333, heightPercent: 50 },
      { x: 33.333, y: 0, widthPercent: 33.333, heightPercent: 50 },
      { x: 66.666, y: 0, widthPercent: 33.333, heightPercent: 50 },
      { x: 0, y: 50, widthPercent: 33.333, heightPercent: 50 },
      { x: 33.333, y: 50, widthPercent: 33.333, heightPercent: 50 },
      { x: 66.666, y: 50, widthPercent: 33.333, heightPercent: 50 },
    ],
  },
  // Custom header + 2 columns
  HEADER_2_COLUMNS: {
    name: "標題 + 2 欄",
    layout: [
      { x: 0, y: 0, widthPercent: 100, heightPercent: 30 },
      { x: 0, y: 30, widthPercent: 50, heightPercent: 70 },
      { x: 50, y: 30, widthPercent: 50, heightPercent: 70 },
    ],
  },
} as const;

/**
 * Chat Bar Text Limits
 */
export const CHAT_BAR_TEXT_LIMITS = {
  MAX_LENGTH: 14,
} as const;

/**
 * Rich Menu Name Limits
 */
export const RICH_MENU_NAME_LIMITS = {
  MAX_LENGTH: 300,
} as const;

/**
 * Default Values
 */
export const DEFAULTS = {
  CHAT_BAR_TEXT: "點擊這裡",
  RICH_MENU_NAME: "新圖文選單",
  SELECTED: true,
} as const;
