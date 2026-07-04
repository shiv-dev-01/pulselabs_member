import React from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { BottomNav } from "./BottomNav";
import { useAuth } from "../../hooks/useAuth";
import { navItems } from "../../config/navigation";
import { IntercomBootstrap } from "../support/IntercomBootstrap";

export function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const { logout } = useAuth();

  return (
    <div className="min-h-screen min-h-[100dvh] bg-background flex">
      <Sidebar onLogout={logout} />

      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        <Header onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />

        <MobileNav
          isOpen={isMobileMenuOpen}
          onToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          navItems={navItems}
          onLogout={logout}
        />

        <main className="flex-1 overflow-x-hidden overflow-y-auto pb-bottom-nav md:pb-8">
          <div className="w-full px-4 py-4 max-w-lg mx-auto md:max-w-5xl md:px-8 md:py-6">
            <Outlet />
          </div>
        </main>
      </div>

      <div className="md:hidden">
        <BottomNav />
      </div>

      <IntercomBootstrap />
    </div>
  );
}
