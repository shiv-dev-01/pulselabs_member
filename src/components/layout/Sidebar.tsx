import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";
import { mainNavItems, bottomNavItems } from "../../config/navigation";
import type { NavItem } from "../../types";
import { useSiteBranding } from "../../providers/SiteBrandingProvider";

interface SidebarProps {
  onLogout: () => void;
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function Sidebar({ onLogout }: SidebarProps) {
  const location = useLocation();
  const { logoSrc, siteName } = useSiteBranding();

  const renderLink = (item: NavItem) => {
    const isActive =
      location.pathname === item.href ||
      (item.href !== "/dashboard" && location.pathname.startsWith(item.href));
    const Icon = item.icon;
    return (
      <Link
        key={item.label}
        to={item.href}
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors",
          isActive
            ? "text-gray-900 font-semibold"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
        {item.label}
      </Link>
    );
  };

  return (
    <aside className="hidden md:flex flex-col w-52 border-r border-border border-r-subtle bg-background h-screen sticky top-0">
      <div className="px-5 py-5">
        <Link to="/dashboard" className="flex items-center gap-2">
          <img src={logoSrc} alt={siteName} className="h-14 w-auto" />
        </Link>
      </div>

      <nav className="flex-1 px-3 space-y-0.5 mt-2 overflow-y-auto">
        {mainNavItems.map(renderLink)}
      </nav>

      <div className="px-3 pb-5 space-y-0.5 border-t border-border/30 pt-3 shrink-0">
        {bottomNavItems.map(renderLink)}
        <button
          type="button"
          onClick={onLogout}
          className={cn(
            "flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm transition-colors",
            "text-muted-foreground hover:text-foreground"
          )}
        >
          <LogOut className="w-[18px] h-[18px]" strokeWidth={1.5} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
