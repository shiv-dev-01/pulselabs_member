import axios, {
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_PATH, API_TOKEN_PATH, PANEL_HOST } from "../../constants/site";

/** FIT50MD main panel API (e.g. .../fit50md/api). */
export const FIT50MD_API_BASE =
  (import.meta.env.VITE_FIT50MD_API_BASE as string) ||
  `${PANEL_HOST.replace(/\/$/, "")}/${API_PATH}/api`;

/** FIT50MD login panel API (e.g. .../fit50md_token/api) — login endpoints only. */
export const FIT50MD_LOGIN_API_BASE =
  (import.meta.env.VITE_FIT50MD_LOGIN_API_BASE as string) ||
  `${PANEL_HOST.replace(/\/$/, "")}/${API_TOKEN_PATH}/api`;

/** @deprecated Use PANEL_HOST from constants/site */
export const OBUHEALTH_PANEL_HOST = PANEL_HOST;

/** @deprecated Use FIT50MD_API_BASE */
export const OBUHEALTH_API_BASE = FIT50MD_API_BASE;

/**
 * Global Panel API configuration.
 * FIT50MD main APIs use /fit50md/api; login uses /fit50md_token/api.
 */
class PanelApi {
  private _baseUrl: string;
  private _headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  constructor() {
    this._baseUrl = PANEL_HOST;
  }

  /** Base URL (e.g. https://panel.whitelabelmd.com) - no trailing slash */
  get baseUrl(): string {
    return this._baseUrl.replace(/\/$/, "");
  }

  set baseUrl(url: string) {
    this._baseUrl = url.replace(/\/$/, "");
  }

  /** Default headers for panel API requests */
  get headers(): Record<string, string> {
    return { ...this._headers };
  }

  set headers(headers: Record<string, string>) {
    this._headers = { ...headers };
  }

  /** Add or override a single header */
  setHeader(key: string, value: string): void {
    this._headers[key] = value;
  }

  /** Remove a header */
  removeHeader(key: string): void {
    delete this._headers[key];
  }

  /** Full URL for main FIT50MD panel API (e.g. .../fit50md/api) */
  get ageshiftApiBase(): string {
    return FIT50MD_API_BASE.replace(/\/$/, "");
  }

  /** Full URL for FIT50MD login API (e.g. .../fit50md_token/api) */
  get loginApiBase(): string {
    return FIT50MD_LOGIN_API_BASE.replace(/\/$/, "");
  }

  /** Full URL for nuviarx API (same base as main panel API) */
  get nuviarxApiBase(): string {
    return this.ageshiftApiBase;
  }

  /** Full URL for raviapis (e.g. .../raviapis) */
  get raviapisBase(): string {
    return `${this.baseUrl}/raviapis`;
  }

  /** Build full URL for a path under the main panel API (path can start with / or not) */
  ageshiftUrl(path: string): string {
    const p = path.startsWith("/") ? path.slice(1) : path;
    return `${this.ageshiftApiBase}/${p}`;
  }

  /** Build full URL for a path under nuviarx/api */
  nuviarxUrl(path: string): string {
    const p = path.startsWith("/") ? path.slice(1) : path;
    return `${this.nuviarxApiBase}/${p}`;
  }

  /** Build full URL for a path under raviapis */
  raviapisUrl(path: string): string {
    const p = path.startsWith("/") ? path.slice(1) : path;
    return `${this.raviapisBase}/${p}`;
  }

  /**
   * Create an axios instance for the FIT50MD main panel API.
   * Use for all authenticated member API calls.
   */
  createAgeshiftClient(): AxiosInstance {
    const instance = axios.create({
      baseURL: this.ageshiftApiBase,
      headers: this.headers,
    });
    instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      config.headers = {
        ...this.headers,
        ...config.headers,
      } as typeof config.headers;
      return config;
    });
    return instance;
  }

  /**
   * Create an axios instance for FIT50MD login API (/fit50md_token/api).
   * Use only for user_login and phone OTP verification.
   */
  createLoginClient(): AxiosInstance {
    const instance = axios.create({
      baseURL: this.loginApiBase,
      headers: this.headers,
    });
    instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      config.headers = {
        ...this.headers,
        ...config.headers,
      } as typeof config.headers;
      return config;
    });
    return instance;
  }

  /**
   * Create an axios instance for the nuviarx API with current base URL and headers.
   */
  createNuviarxClient(): AxiosInstance {
    const instance = axios.create({
      baseURL: this.nuviarxApiBase,
      headers: this.headers,
    });
    instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      config.headers = {
        ...this.headers,
        ...config.headers,
      } as typeof config.headers;
      return config;
    });
    return instance;
  }
}

/** Singleton instance - import this everywhere you need panel base URL or clients */
export const panelApi = new PanelApi();

/** Pre-created axios client for FIT50MD main panel API (same as main `api` in config.ts) */
export const panelAgeshiftClient = panelApi.createAgeshiftClient();

/** Pre-created axios client for FIT50MD login API (/fit50md_token/api) */
export const panelLoginClient = panelApi.createLoginClient();
