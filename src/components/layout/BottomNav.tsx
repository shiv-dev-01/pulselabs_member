import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Pill,
  ShoppingCart,
  MessageSquare,
  User,
  FileText,
} from "lucide-react";

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

const bottomNavItems = [
  { icon: LayoutDashboard, label: "Home", href: "/dashboard" },
  { icon: Pill, label: "Refills", href: "/refills" },
  { icon: ShoppingCart, label: "Orders", href: "/orders" },
  { icon: MessageSquare, label: "Talk to Dr.", href: "/chat" },
  { icon: User, label: "Account", href: "/account" },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 nav-card-bg backdrop-blur-xl border-t border-border">
      <div className="flex items-center justify-around h-bottom-nav max-w-lg mx-auto px-2 min-h-[4rem]">
        {bottomNavItems.map(({ icon: Icon, label, href }) => {
          const isActive =
            location.pathname === href ||
            (href !== "/dashboard" && location.pathname.startsWith(href));
          return (
            <Link
              key={href}
              to={href}
              onClick={undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 px-3 min-w-0 flex-1 rounded-lg transition-all duration-200 touch-feedback relative",
                isActive ? "text-gray-900" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div
                className={cn(
                  "p-1.5 rounded-lg transition-all duration-200 flex items-center justify-center",
                  isActive && "bg-gray-100"
                )}
              >
                <Icon
                  className="w-5 h-5 flex-shrink-0"
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium transition-all truncate max-w-full",
                  isActive && "font-medium text-gray-900"
                )}
              >
                {label}
              </span>
              {isActive && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}