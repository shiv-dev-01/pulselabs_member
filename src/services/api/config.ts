import axios from "axios";
import { storage } from "../../utils/storage";
import {
  FIT50MD_API_BASE,
  panelApi,
  panelAgeshiftClient,
  panelLoginClient,
} from "./panelApi";

// Main API: https://panel.whitelabelmd.com/fit50md/api
export const api = panelAgeshiftClient;
// Login API: https://panel.whitelabelmd.com/fit50md_token/api (user_login, phone OTP only)
export const loginApi = panelLoginClient;
export { panelApi };

export const api2 = axios.create({
  baseURL: FIT50MD_API_BASE,
});

export const api3 = axios.create({
  baseURL: FIT50MD_API_BASE,
});

// Create axios instance for chat API
export const chatApi = axios.create({
  baseURL: "https://api.mdintegrations.com/v1/partner",
});

/**
 * Order-op test data: WLMD backend (replaces api.whitelabelmd.com/client/site/238/order-op/test/{orderId}).
 * Override with VITE_WLMD_ORDER_OP_TEST_BASE (no trailing slash; site id is in path, e.g. .../getOrderOpTest/238).
 */
export function buildOrderOpTestUrl(orderId: string): string {
  const base =
    (import.meta.env.VITE_WLMD_ORDER_OP_TEST_BASE as string) ||
    `${FIT50MD_API_BASE.replace(/\/$/, "")}/getOrderOpTest/238`;
  return `${base.replace(/\/$/, "")}/${encodeURIComponent(orderId)}`;
}

// Create axios instance for whitelabel API (uploads, etc. — site 238)
export const whitelabelApi180 = axios.create({
  baseURL: "https://api.whitelabelmd.com/client/site/238",
  headers: {
    authtoken: "geckos-api-key=gokul428use",
  },
});

// Create axios instance for whitelabel API upload endpoint
export const whitelabelUploadApi = axios.create({
  baseURL: "https://api.whitelabelmd.com",
  headers: {
    authtoken: "geckos-api-key=gokul428use",
  },
});

// Create axios instance for MD Integrations API (site 238)
export const mdIntegrationsApi = axios.create({
  baseURL: "https://api.whitelabelmd.com/v1/site/238",
  headers: {
    authtoken: "geckos-api-key=gokul428use",
  },
});

// Order timeline API (v1/site/238) with Basic Auth + authtoken
const orderTimelineUser =
  (import.meta.env.VITE_ORDER_TIMELINE_USER as string) ||
  "whitelabelmd_test_qfBktNLL04XslmzVSXVm201qC3eKT498";
const orderTimelinePass =
  (import.meta.env.VITE_ORDER_TIMELINE_PASS as string) ||
  "XpNVgsZW1ZBrW9WZVMqvOoQGheMM2Ek0";

export const orderTimelineApi = axios.create({
  baseURL: "https://api.whitelabelmd.com/v1/site/238",
  headers: {
    authtoken: "geckos-api-key=gokul428use",
  },
  auth: {
    username: orderTimelineUser,
    password: orderTimelinePass,
  },
});

// Add request interceptor to add auth token only for chat API
chatApi.interceptors.request.use(
  (config) => {
    const token = storage.getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Add request interceptor for main panel API calls.
// Backend expects `login_token` value in the `Authorization` header.
panelAgeshiftClient.interceptors.request.use(
  (config) => {
    const loginToken = storage.getLoginToken();
    if (loginToken) {
      const headers = (config.headers as any) || {};
      headers.Authorization = loginToken; // backend expects raw token, not Bearer (per your requirement)
      // Remove legacy header if it was set somewhere else.
      delete headers.login_token;
      (config.headers as any) = headers;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

function handleTokenExpired(message?: unknown) {
  // Clear local session first so the login page can bootstrap fresh state.
  storage.clearAuth();
  // Avoid relying on backend shape beyond "token expired" wording.
  if (typeof message === "string") {
    // eslint-disable-next-line no-console
    console.warn("Token expired:", message);
  }
  window.location.href = "/login";
}

// Add response interceptor to handle token expiration for chat API
chatApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      handleTokenExpired();
    }
    return Promise.reject(error);
  },
);

// Add response interceptor for main panel API calls.
// Backend sometimes returns `{ status: 0, message: "Token expired..." }` without HTTP 401.
panelAgeshiftClient.interceptors.response.use(
  (response) => {
    const data = response.data as any;
    if (
      data?.status === 0 &&
      typeof data?.message === "string" &&
      data.message.toLowerCase().includes("token expired")
    ) {
      handleTokenExpired(data.message);
    }
    return response;
  },
  (error) => {
    const data = error.response?.data as any;
    const message =
      typeof data?.message === "string" ? data.message : undefined;

    if (
      error.response?.status === 401 ||
      (data?.status === 0 &&
        typeof message === "string" &&
        message.toLowerCase().includes("token expired"))
    ) {
      handleTokenExpired(message);
    }

    return Promise.reject(error);
  },
);
