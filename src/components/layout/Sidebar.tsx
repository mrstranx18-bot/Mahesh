"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Building2,
  Users,
  Home,
  CreditCard,
  MessageSquare,
  HelpCircle,
  Phone,
  Store,
  Megaphone,
  Settings,
  LogOut,
  Bell,
  BarChart3,
  Upload,
  Send,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { useQuery } from "convex/react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

function getSuperAdminNav(locale: string): NavItem[] {
  return [
    { label: "Dashboard", href: `/${locale}/super-admin`, icon: <LayoutDashboard size={18} /> },
    { label: "Societies", href: `/${locale}/super-admin/societies`, icon: <Building2 size={18} /> },
    { label: "Users", href: `/${locale}/super-admin/users`, icon: <Users size={18} /> },
    { label: "Payments", href: `/${locale}/super-admin/payments`, icon: <CreditCard size={18} /> },
    { label: "Notifications", href: `/${locale}/super-admin/notifications`, icon: <Bell size={18} /> },
    { label: "Templates", href: `/${locale}/super-admin/templates`, icon: <MessageSquare size={18} /> },
    { label: "Analytics", href: `/${locale}/super-admin/analytics`, icon: <BarChart3 size={18} /> },
    { label: "Data", href: `/${locale}/super-admin/data`, icon: <Upload size={18} /> },
  ];
}

function getAdminNav(locale: string): NavItem[] {
  return [
    { label: "Dashboard", href: `/${locale}/admin`, icon: <LayoutDashboard size={18} /> },
    { label: "Members", href: `/${locale}/admin/members`, icon: <Users size={18} /> },
    { label: "Units", href: `/${locale}/admin/units`, icon: <Home size={18} /> },
    { label: "Maintenance", href: `/${locale}/admin/maintenance`, icon: <CreditCard size={18} /> },
    { label: "Complaints", href: `/${locale}/admin/complaints`, icon: <MessageSquare size={18} /> },
    { label: "Announcements", href: `/${locale}/admin/announcements`, icon: <Megaphone size={18} /> },
    { label: "FAQs", href: `/${locale}/admin/faqs`, icon: <HelpCircle size={18} /> },
    { label: "Emergency", href: `/${locale}/admin/emergency`, icon: <Phone size={18} /> },
    { label: "Vendors", href: `/${locale}/admin/vendors`, icon: <Store size={18} /> },
    { label: "Broadcast", href: `/${locale}/admin/broadcast`, icon: <Send size={18} /> },
    { label: "Payment Settings", href: `/${locale}/admin/payment-settings`, icon: <Settings size={18} /> },
  ];
}

function getDashboardNav(locale: string): NavItem[] {
  return [
    { label: "Dashboard", href: `/${locale}/dashboard`, icon: <LayoutDashboard size={18} /> },
    { label: "Maintenance", href: `/${locale}/dashboard/maintenance`, icon: <CreditCard size={18} /> },
    { label: "Complaints", href: `/${locale}/dashboard/complaints`, icon: <MessageSquare size={18} /> },
    { label: "Announcements", href: `/${locale}/dashboard/announcements`, icon: <Megaphone size={18} /> },
    { label: "FAQs", href: `/${locale}/dashboard/faqs`, icon: <HelpCircle size={18} /> },
    { label: "Emergency", href: `/${locale}/dashboard/emergency`, icon: <Phone size={18} /> },
    { label: "Vendors", href: `/${locale}/dashboard/vendors`, icon: <Store size={18} /> },
    { label: "Profile", href: `/${locale}/dashboard/profile`, icon: <Settings size={18} /> },
  ];
}

interface SidebarProps {
  role: "super_admin" | "society_admin" | "owner" | "tenant";
  locale: string;
}

export function Sidebar({ role, locale }: SidebarProps) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const { user } = useUser();
  const [collapsed, setCollapsed] = useState(false);

  const navItems =
    role === "super_admin"
      ? getSuperAdminNav(locale)
      : role === "society_admin"
        ? getAdminNav(locale)
        : getDashboardNav(locale);

  const roleLabel =
    role === "super_admin"
      ? "Super Admin"
      : role === "society_admin"
        ? "Society Admin"
        : role === "owner"
          ? "Owner"
          : "Tenant";

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-gray-900">SocietyOS</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </Button>
      </div>

      {!collapsed && (
        <div className="px-4 py-3 border-b border-gray-100">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{roleLabel}</p>
          <p className="text-sm font-medium text-gray-900 truncate mt-0.5">
            {user?.fullName ?? user?.primaryEmailAddress?.emailAddress}
          </p>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto p-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-0.5",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? item.label : undefined}
            >
              {item.icon}
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-2 border-t border-gray-100">
        <Button
          variant="ghost"
          className={cn(
            "w-full text-gray-700 hover:text-red-600",
            collapsed ? "px-2 justify-center" : "justify-start gap-3",
          )}
          onClick={() => signOut()}
        >
          <LogOut size={18} />
          {!collapsed && "Sign Out"}
        </Button>
      </div>
    </div>
  );
}
