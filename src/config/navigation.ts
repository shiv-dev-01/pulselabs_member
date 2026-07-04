import {
  LayoutDashboard,
  ShoppingCart,
  User,
  Video,
  MessageSquare,
  Headphones,
  Lock,
  Pill,
  Settings,
} from "lucide-react";
import type { NavItem } from "../types";

export const mainNavItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Home", href: "/dashboard" },
  { icon: ShoppingCart, label: "Orders", href: "/orders" },
  { icon: Pill, label: "Refill Medication", href: "/refills" },
  { icon: MessageSquare, label: "Talk to Doctor", href: "/chat" },
  { icon: Video, label: "Instruction Videos", href: "/videos" },
  // { icon: Headphones, label: "Member Support", href: "/member-support" },
];

export const bottomNavItems: NavItem[] = [
  { icon: User, label: "Account Details", href: "/account" },
  { icon: Lock, label: "Update Password", href: "/password" },
];

// Desktop sidebar: design order – Home, Medications, Chat, Orders, Manage account, Settings
export const sidebarDesktopMain: NavItem[] = [
  { icon: LayoutDashboard, label: "Home", href: "/dashboard" },
  { icon: Pill, label: "Medications", href: "/refills" },
  { icon: MessageSquare, label: "Chat", href: "/chat" },
  { icon: ShoppingCart, label: "Orders", href: "/orders" },
];

export const sidebarDesktopBottom: NavItem[] = [
  { icon: User, label: "Manage account", href: "/account" },
  { icon: Settings, label: "Settings", href: "/password" },
];

// Full list for MobileNav (Instruction Videos filtered in Sidebar by category)
export const navItems: NavItem[] = [...mainNavItems, ...bottomNavItems];
