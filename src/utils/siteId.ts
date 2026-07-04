import { SITE_ID } from "../constants/site";

let runtimeSiteId = SITE_ID;

export function setRuntimeSiteId(siteId: string): void {
  runtimeSiteId = siteId.trim();
}

export function getSiteId(): string {
  return runtimeSiteId;
}

export function requireSiteId(): string {
  if (!runtimeSiteId) {
    throw new Error(
      "Site ID is not configured. Set VITE_SITE_ID or ensure the API returns site_id.",
    );
  }
  return runtimeSiteId;
}
