import { Link, useLocation } from "react-router-dom";
import { X, LogOut } from "lucide-react";
import { useUser } from "../../hooks/useUser";
import { useUserDetails } from "../../hooks/useUserDetails";
import type { NavItem } from '../../types';

interface MobileNavProps {
  isOpen: boolean;
  onToggle: () => void;
  navItems: NavItem[];
  onLogout: () => void;
}

export function MobileNav({ isOpen, onToggle, navItems, onLogout }: MobileNavProps) {
  const location = useLocation();
  const user = useUser();
  const { userDetails } = useUserDetails();

  // Use API data if available, fallback to localStorage data
  const displayName = userDetails?.first_name && userDetails?.last_name
    ? `${userDetails.first_name} ${userDetails.last_name}`
    : user.name || "User";

  const displayEmail = userDetails?.email || user.email || "user@example.com";

  const displayInitials = userDetails?.first_name && userDetails?.last_name
    ? `${userDetails.first_name.charAt(0)}${userDetails.last_name.charAt(0)}`
    : user.initials || "U";

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background z-40 md:hidden">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-end p-4 border-b border-border">
          <button
            type="button"
            onClick={onToggle}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors touch-feedback"
            aria-label="Close menu"
          >
            <X className="w-6 h-6" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-3 p-4 bg-muted/60 rounded-xl border border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-semibold text-lg">
                {displayInitials}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">{displayName}</p>
                <p className="text-sm text-muted-foreground truncate">{displayEmail}</p>
              </div>
            </div>

            <nav className="space-y-0.5">
              {navItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${isActive
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }`}
                    onClick={onToggle}
                  >
                    <item.icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  onToggle();
                  onLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
              >
                <LogOut className="w-[18px] h-[18px]" strokeWidth={1.5} />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}