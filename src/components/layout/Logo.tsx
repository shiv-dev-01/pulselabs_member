import React from "react";
import { Link } from "react-router-dom";
import { SITE_URL } from "../../constants/site";
import { useSiteBranding } from "../../providers/SiteBrandingProvider";

export function Logo() {
  const { logoSrc, siteName } = useSiteBranding();

  return (
    <Link
      to={SITE_URL}
      target="_blank"
      className="flex items-center"
    >
      <img src={logoSrc} alt={siteName} className="h-16 w-auto md:h-16 logo_my" />
    </Link>
  );
}
