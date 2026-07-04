import { api } from "./config";
import { LOGO_URL, SITE_ID } from "../../constants/site";

export interface SiteBranding {
  siteId: string;
  logoUrl: string;
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }
  return "";
}

function parseSiteBranding(data: unknown): SiteBranding {
  const root = (data ?? {}) as Record<string, unknown>;
  const payload =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;

  const siteId = pickString(
    payload.site_id,
    payload.siteId,
    payload.siteid,
    SITE_ID,
  );

  const logoUrl = pickString(
    payload.logo,
    payload.logo_url,
    payload.logoUrl,
    payload.site_logo,
    LOGO_URL,
  );

  return { siteId, logoUrl };
}

/**
 * Load logo and site id from the panel API.
 * Falls back to VITE_LOGO_URL / VITE_SITE_ID when the endpoint is unavailable.
 */
export async function fetchSiteBranding(): Promise<SiteBranding> {
  const fallback: SiteBranding = {
    siteId: SITE_ID,
    logoUrl: LOGO_URL,
  };

  try {
    const response = await api.post<unknown>("/get_site_details", {});
    const parsed = parseSiteBranding(response.data);
    return {
      siteId: parsed.siteId || fallback.siteId,
      logoUrl: parsed.logoUrl || fallback.logoUrl,
    };
  } catch {
    return fallback;
  }
}
