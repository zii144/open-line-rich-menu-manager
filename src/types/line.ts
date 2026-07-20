/**
 * TypeScript interfaces for LINE Messaging API
 * Based on: https://developers.line.biz/en/reference/messaging-api/
 */

/**
 * Rich Menu Size
 */
export interface RichMenuSize {
  width: number;
  height: number;
}

/**
 * Rich Menu Area Bounds
 */
export interface RichMenuBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Action Types
 */
export type ActionType =
  | "uri"
  | "message"
  | "postback"
  | "datetimepicker"
  | "richmenuswitch";

/**
 * URI Action
 */
export interface URIAction {
  type: "uri";
  label?: string;
  uri: string;
  altUri?: {
    desktop: string;
  };
}

/**
 * Message Action
 */
export interface MessageAction {
  type: "message";
  label?: string;
  text: string;
}

/**
 * Postback Action
 */
export interface PostbackAction {
  type: "postback";
  label?: string;
  data: string;
  displayText?: string;
  inputOption?: "closeRichMenu" | "openRichMenu" | "openKeyboard" | "openVoice";
  fillInText?: string;
}

/**
 * Datetime Picker Action
 */
export interface DatetimePickerAction {
  type: "datetimepicker";
  label?: string;
  data: string;
  mode: "date" | "time" | "datetime";
  initial?: string;
  max?: string;
  min?: string;
}

/**
 * Rich Menu Switch Action
 */
export interface RichMenuSwitchAction {
  type: "richmenuswitch";
  label?: string;
  richMenuAliasId: string;
  data: string;
}

/**
 * Union type for all actions
 */
export type RichMenuAction =
  | URIAction
  | MessageAction
  | PostbackAction
  | DatetimePickerAction
  | RichMenuSwitchAction;

/**
 * Rich Menu Area
 */
export interface RichMenuArea {
  bounds: RichMenuBounds;
  action: RichMenuAction;
}

/**
 * Rich Menu Object
 */
export interface RichMenu {
  richMenuId?: string;
  size: RichMenuSize;
  selected: boolean;
  name: string;
  chatBarText: string;
  areas: RichMenuArea[];
}

/**
 * Rich Menu Response from LINE API
 */
export interface RichMenuResponse {
  richMenuId: string;
  size: RichMenuSize;
  selected: boolean;
  name: string;
  chatBarText: string;
  areas: RichMenuArea[];
}

/**
 * Rich Menu List Response
 */
export interface RichMenuListResponse {
  richmenus: RichMenuResponse[];
}

/**
 * Rich Menu Create Request
 */
export interface CreateRichMenuRequest {
  size: RichMenuSize;
  selected: boolean;
  name: string;
  chatBarText: string;
  areas: RichMenuArea[];
}

/**
 * Rich Menu Alias
 */
export interface RichMenuAlias {
  richMenuAliasId: string;
  richMenuId: string;
}

// Message quota types
export interface MessageQuota {
  type: "none" | "limited";
  value?: number;
}

export interface MessageConsumption {
  totalUsage: number;
}

export interface DeliveryStats {
  status: "ready" | "unready" | "out_of_service";
  success?: number;
}

export interface QuotaDashboardData {
  quota: MessageQuota;
  consumption: MessageConsumption;
  replyStats: DeliveryStats;
  pushStats: DeliveryStats;
  multicastStats: DeliveryStats;
  broadcastStats: DeliveryStats;
  date: string;
}

/**
 * Error Response from LINE API
 */
export interface LineAPIError {
  message: string;
  details?: Array<{
    message: string;
    property: string;
  }>;
}

/**
 * Predefined Rich Menu Sizes
 */
export const RICH_MENU_SIZES = {
  FULL_2500: { width: 2500, height: 1686 },
  FULL_1200: { width: 1200, height: 810 },
  FULL_1040: { width: 1040, height: 585 },
  HALF_2500: { width: 2500, height: 843 },
  HALF_1200: { width: 1200, height: 405 },
} as const;

/**
 * Rich Menu Size Type
 */
export type RichMenuSizeType = keyof typeof RICH_MENU_SIZES;

/**
 * Local Rich Menu with Image (for editor)
 */
export interface LocalRichMenu extends RichMenu {
  imageFile?: File;
  imageUrl?: string;
  isDefault?: boolean;
}
