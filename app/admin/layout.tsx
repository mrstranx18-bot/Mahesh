"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, CreditCard, Activity,
  Star, Settings, Shield, LogOut, ChevronRight
} from "lucide-react";
import { clsx } from "clsx";

const adminNav = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
  { label: "System Monitor", href: "/admin/system", icon: Activity },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Admin sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-black/50 border-r border-gray-800 fixed left-0 top-0 bottom-0">
        <div className="p-5 border-b border-gray-800">
          <Link href="/" className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">Admin Panel</span>
          </Link>
          <span className="text-xs text-gray-500 ml-10">ReviewBoost AI</span>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {adminNav.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
                  active ? "bg-red-500/20 text-red-400 border border-red-500/30" : "text-gray-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-800">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-4 py-2.5 text-gray-400 hover:text-white text-sm rounded-xl hover:bg-white/5 transition-all"
          >
            <Star className="w-4 h-4" /> Back to Dashboard
          </Link>
          <button className="flex items-center gap-3 px-4 py-2.5 text-gray-400 hover:text-red-400 text-sm rounded-xl hover:bg-red-500/10 transition-all w-full mt-1">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      <div className="lg:pl-60 flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 px-6">
          <div className="flex items-center justify-between h-14">
            <p className="text-gray-300 text-sm font-medium">Admin Portal</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-gray-400 text-xs">All systems operational</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
