/** PulseLabs member portal branding and site configuration. */
export const SITE_NAME = "PulseLabs";
export const SITE_DISPLAY_NAME = "PulseLabs";

export const SITE_URL =
  (import.meta.env.VITE_SITE_URL as string) || "https://www.pulselabs.com";

export const SUPPORT_EMAIL =
  (import.meta.env.VITE_SUPPORT_EMAIL as string) || "support@pulselabs.com";

/** Site ID for WLMD / panel APIs — override via env or API response. */
export const SITE_ID =
  (import.meta.env.VITE_SITE_ID as string) || "359";

/** Logo URL override — API may also supply logo at runtime. */
export const LOGO_URL =
  (import.meta.env.VITE_LOGO_URL as string) || "";

export const ONBOARDING_BASE_URL =
  (import.meta.env.VITE_ONBOARDING_URL as string) ||
  `${SITE_URL.replace(/\/$/, "")}/onboarding/`;

export const WEIGHT_LOSS_CHECKIN_URL =
  (import.meta.env.VITE_WEIGHT_LOSS_CHECKIN_URL as string) ||
  `${SITE_URL.replace(/\/$/, "")}/weight-loss-checkin/`;

export const MEMBER_REFILLS_URL =
  (import.meta.env.VITE_MEMBER_REFILLS_URL as string) ||
  `${SITE_URL.replace(/\/$/, "")}/refills`;

/** Shared panel host for PulseLabs API routes. */
export const PANEL_HOST =
  (import.meta.env.VITE_PANEL_BASE_URL as string) ||
  "https://panel.whitelabelmd.com";

/** Main panel API path — all authenticated member APIs (cart, orders, chat, etc.). */
export const API_PATH = "fit50md";

/** Login-only panel API path — user_login and phone OTP verification. */
export const API_TOKEN_PATH = "fit50md_token";
