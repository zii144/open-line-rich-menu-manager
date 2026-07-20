/**
 * Fork-friendly app branding.
 * Override via NEXT_PUBLIC_APP_NAME in `.env.local`.
 */
export const DEFAULT_APP_NAME = "LINE Rich Menu Editor";
export const DEFAULT_APP_DESCRIPTION =
  "Create and manage LINE Official Account rich menus";

export function getAppName(): string {
  return process.env.NEXT_PUBLIC_APP_NAME?.trim() || DEFAULT_APP_NAME;
}

export function getAppDescription(): string {
  return (
    process.env.NEXT_PUBLIC_APP_DESCRIPTION?.trim() || DEFAULT_APP_DESCRIPTION
  );
}
