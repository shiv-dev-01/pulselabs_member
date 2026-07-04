import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import defaultLogo from "../assets/img/pulselabs_logo.webp";
import {
  LOGO_URL,
  SITE_DISPLAY_NAME,
  SITE_ID,
} from "../constants/site";
import {
  fetchSiteBranding,
  type SiteBranding,
} from "../services/api/siteBranding";
import { setRuntimeSiteId } from "../utils/siteId";

interface SiteBrandingContextValue extends SiteBranding {
  siteName: string;
  logoSrc: string;
  isLoading: boolean;
}

const SiteBrandingContext = createContext<SiteBrandingContextValue | null>(null);

export function SiteBrandingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [branding, setBranding] = useState<SiteBranding>(() => {
    if (SITE_ID) {
      setRuntimeSiteId(SITE_ID);
    }
    return {
      siteId: SITE_ID,
      logoUrl: LOGO_URL,
    };
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchSiteBranding()
      .then((next) => {
        if (!cancelled) {
          if (next.siteId) {
            setRuntimeSiteId(next.siteId);
          }
          setBranding(next);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<SiteBrandingContextValue>(
    () => ({
      ...branding,
      siteName: SITE_DISPLAY_NAME,
      logoSrc: branding.logoUrl || defaultLogo,
      isLoading,
    }),
    [branding, isLoading],
  );

  return (
    <SiteBrandingContext.Provider value={value}>
      {children}
    </SiteBrandingContext.Provider>
  );
}

export function useSiteBranding(): SiteBrandingContextValue {
  const context = useContext(SiteBrandingContext);
  if (!context) {
    throw new Error("useSiteBranding must be used within SiteBrandingProvider");
  }
  return context;
}
