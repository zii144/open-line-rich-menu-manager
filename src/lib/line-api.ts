/**
 * LINE Messaging API Client
 * Wrapper for LINE Messaging API endpoints
 */

import {
  RichMenuResponse,
  RichMenuListResponse,
  CreateRichMenuRequest,
  LineAPIError,
  RichMenuAlias,
} from "@/types/line";
import { LINE_API_ENDPOINTS } from "./constants";

/**
 * LINE API Client Class
 */
export class LineAPIClient {
  private channelAccessToken: string;
  private baseUrl: string;
  private dataUrl: string;

  constructor(channelAccessToken: string) {
    this.channelAccessToken = channelAccessToken;
    this.baseUrl = LINE_API_ENDPOINTS.BASE_URL;
    this.dataUrl = LINE_API_ENDPOINTS.DATA_URL;
  }

  /**
   * Get default headers for LINE API requests
   */
  private getHeaders(contentType: string = "application/json"): HeadersInit {
    return {
      Authorization: `Bearer ${this.channelAccessToken}`,
      "Content-Type": contentType,
    };
  }

  /**
   * Handle API errors
   */
  private async handleError(response: Response): Promise<never> {
    let errorMessage = `LINE API Error: ${response.status} ${response.statusText}`;

    try {
      const errorData: LineAPIError = await response.json();
      errorMessage = errorData.message;

      if (errorData.details && errorData.details.length > 0) {
        errorMessage +=
          "\nDetails: " +
          errorData.details
            .map((d) => `${d.property}: ${d.message}`)
            .join(", ");
      }
    } catch {
      // If parsing fails, use default error message
    }

    throw new Error(errorMessage);
  }

  /**
   * Create a rich menu
   */
  async createRichMenu(
    richMenu: CreateRichMenuRequest
  ): Promise<{ richMenuId: string }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.CREATE_RICH_MENU}`,
      {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(richMenu),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.json();
  }

  /**
   * Get a rich menu by ID
   */
  async getRichMenu(richMenuId: string): Promise<RichMenuResponse> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.GET_RICH_MENU(richMenuId)}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.json();
  }

  /**
   * Delete a rich menu
   */
  async deleteRichMenu(richMenuId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.DELETE_RICH_MENU(richMenuId)}`,
      {
        method: "DELETE",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Get list of all rich menus
   */
  async listRichMenus(): Promise<RichMenuListResponse> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.LIST_RICH_MENUS}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.json();
  }

  /**
   * Upload rich menu image
   */
  async uploadRichMenuImage(
    richMenuId: string,
    imageFile: File | Blob
  ): Promise<void> {
    const response = await fetch(
      `${this.dataUrl}${LINE_API_ENDPOINTS.UPLOAD_RICH_MENU_IMAGE(richMenuId)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.channelAccessToken}`,
          "Content-Type": imageFile.type || "image/png",
        },
        body: imageFile,
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Download rich menu image
   */
  async downloadRichMenuImage(richMenuId: string): Promise<Blob> {
    const response = await fetch(
      `${this.dataUrl}${LINE_API_ENDPOINTS.DOWNLOAD_RICH_MENU_IMAGE(
        richMenuId
      )}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.channelAccessToken}`,
        },
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.blob();
  }

  /**
   * Set default rich menu
   */
  async setDefaultRichMenu(richMenuId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.SET_DEFAULT_RICH_MENU(richMenuId)}`,
      {
        method: "POST",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Get default rich menu ID
   */
  async getDefaultRichMenuId(): Promise<{ richMenuId: string }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.GET_DEFAULT_RICH_MENU}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.json();
  }

  /**
   * Cancel default rich menu
   */
  async cancelDefaultRichMenu(): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.CANCEL_DEFAULT_RICH_MENU}`,
      {
        method: "DELETE",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Link rich menu to user
   */
  async linkRichMenuToUser(userId: string, richMenuId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.LINK_USER_RICH_MENU(
        userId,
        richMenuId
      )}`,
      {
        method: "POST",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Unlink rich menu from user
   */
  async unlinkRichMenuFromUser(userId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.UNLINK_USER_RICH_MENU(userId)}`,
      {
        method: "DELETE",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Get user's rich menu
   */
  async getUserRichMenu(userId: string): Promise<{ richMenuId: string }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.GET_USER_RICH_MENU(userId)}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.json();
  }

  /**
   * Create rich menu alias
   */
  async createRichMenuAlias(
    richMenuAliasId: string,
    richMenuId: string
  ): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.CREATE_RICH_MENU_ALIAS}`,
      {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({
          richMenuAliasId,
          richMenuId,
        }),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Update rich menu alias
   */
  async updateRichMenuAlias(
    richMenuAliasId: string,
    newRichMenuId: string
  ): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.UPDATE_RICH_MENU_ALIAS(
        richMenuAliasId
      )}`,
      {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({
          richMenuId: newRichMenuId,
        }),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Delete rich menu alias
   */
  async deleteRichMenuAlias(richMenuAliasId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.DELETE_RICH_MENU_ALIAS(
        richMenuAliasId
      )}`,
      {
        method: "DELETE",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }
  }

  /**
   * Get rich menu alias
   */
  async getRichMenuAlias(richMenuAliasId: string): Promise<RichMenuAlias> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.GET_RICH_MENU_ALIAS(
        richMenuAliasId
      )}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.json();
  }

  /**
   * List all rich menu aliases
   */
  async listRichMenuAliases(): Promise<{ aliases: RichMenuAlias[] }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.LIST_RICH_MENU_ALIASES}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      await this.handleError(response);
    }

    return response.json();
  }

  /**
   * Get message quota limit
   */
  async getMessageQuota(): Promise<{
    type: "none" | "limited";
    value?: number;
  }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.MESSAGE_QUOTA}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );
    if (!response.ok) {
      await this.handleError(response);
    }
    return response.json();
  }

  /**
   * Get message consumption for current month
   */
  async getMessageConsumption(): Promise<{
    totalUsage: number;
  }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.MESSAGE_CONSUMPTION}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );
    if (!response.ok) {
      await this.handleError(response);
    }
    return response.json();
  }

  /**
   * Get reply message delivery stats
   */
  async getReplyDeliveryStats(date: string): Promise<{
    status: "ready" | "unready" | "out_of_service";
    success?: number;
  }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.REPLY_DELIVERY}?date=${date}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );
    if (!response.ok) {
      await this.handleError(response);
    }
    return response.json();
  }

  /**
   * Get push message delivery stats
   */
  async getPushDeliveryStats(date: string): Promise<{
    status: "ready" | "unready" | "out_of_service";
    success?: number;
  }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.PUSH_DELIVERY}?date=${date}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );
    if (!response.ok) {
      await this.handleError(response);
    }
    return response.json();
  }

  /**
   * Get multicast message delivery stats
   */
  async getMulticastDeliveryStats(date: string): Promise<{
    status: "ready" | "unready" | "out_of_service";
    success?: number;
  }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.MULTICAST_DELIVERY}?date=${date}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );
    if (!response.ok) {
      await this.handleError(response);
    }
    return response.json();
  }

  /**
   * Get broadcast message delivery stats
   */
  async getBroadcastDeliveryStats(date: string): Promise<{
    status: "ready" | "unready" | "out_of_service";
    success?: number;
  }> {
    const response = await fetch(
      `${this.baseUrl}${LINE_API_ENDPOINTS.BROADCAST_DELIVERY}?date=${date}`,
      {
        method: "GET",
        headers: this.getHeaders(),
      }
    );
    if (!response.ok) {
      await this.handleError(response);
    }
    return response.json();
  }
}

/**
 * Create LINE API client instance
 */
export function createLineAPIClient(channelAccessToken: string): LineAPIClient {
  return new LineAPIClient(channelAccessToken);
}
