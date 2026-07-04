import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Menu, LogOut, Bell, Settings } from "lucide-react";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useUser } from "../../hooks/useUser";
import { useUserDetails } from "../../hooks/useUserDetails";
import { useAuth } from "../../hooks/useAuth";
import { useOnClickOutside } from "../../hooks/useOnClickOutside";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

interface HeaderProps {
  onMenuToggle: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const isMobile = useIsMobile();
  const user = useUser();
  const { userDetails } = useUserDetails();
  const { logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(profileRef, () => setProfileOpen(false));

  // Use API data if available, fallback to localStorage data
  const displayName = userDetails?.first_name && userDetails?.last_name
    ? `${userDetails.first_name} ${userDetails.last_name}`
    : user.name || "User";

  const displayEmail = userDetails?.email || user.email || "user@example.com";

  const displayInitials = userDetails?.first_name && userDetails?.last_name
    ? `${userDetails.first_name.charAt(0)}${userDetails.last_name.charAt(0)}`
    : user.initials || "U";

  const firstName = userDetails?.first_name || user.name?.split(" ")[0] || "Alex";
  const greeting = `${getTimeGreeting()}, ${firstName}`;

  return (
    <header className="sticky top-0 z-40 header-sticky-bg backdrop-blur-xl border-b border-b-subtle safe-top">
      <div className="flex items-center justify-between h-nav md:h-14 px-4 md:px-8 max-w-full">
        {/* Left – mobile: menu + greeting. Desktop: greeting only (logo in sidebar) */}
        <div className="flex items-center gap-3 md:gap-4 min-w-0">
          {isMobile && (
            <button
              type="button"
              onClick={onMenuToggle}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors touch-feedback shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" strokeWidth={1.5} />
            </button>
          )}
          <span className="text-xl font-semibold text-foreground truncate">
            {greeting}
          </span>
        </div>

        {/* Right – mobile: Bell + Settings. Desktop: Avatar */}
        <div className="flex items-center gap-1 shrink-0">
          {isMobile ? (
            <>
              <Link
                to="/chat"
                className="relative p-2.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors touch-feedback"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" strokeWidth={1.5} />
                {/* <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center border-2 border-background">
                  3
                </span> */}
              </Link>
              <Link
                to="/password"
                className="p-2.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors touch-feedback"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5" strokeWidth={1.5} />
              </Link>
            </>
          ) : (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-900 text-xs font-semibold hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
                aria-expanded={profileOpen}
                aria-haspopup="true"
              >
                {displayInitials}
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl shadow-lg border border-border bg-card py-1 z-50">
                  <div className="px-4 py-2 border-b border-border">
                    <p className="text-sm font-medium text-card-foreground truncate">{displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{displayEmail}</p>
                  </div>
                  <button
                    onClick={logout}
                    className="w-full px-4 py-2 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
