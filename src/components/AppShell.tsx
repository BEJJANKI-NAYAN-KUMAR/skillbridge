"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
  Award,
  Briefcase,
  Map as MapIcon,
  CalendarDays,
  Bot,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/assessments", label: "Skill Assessment", icon: ClipboardCheck },
  { href: "/skills", label: "My Skills", icon: Award },
  { href: "/career-gap", label: "Career Gap Analysis", icon: Briefcase },
  { href: "/roadmap", label: "Learning Roadmap", icon: MapIcon },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/analytics", label: "Progress Analytics", icon: BarChart3 },
  { href: "/settings", label: "Profile & Settings", icon: Settings },
];

export function AppShell({
  user,
  integrations,
  children,
}: {
  user: { id: string; name: string; email: string; role: string };
  integrations: { geminiConfigured: boolean; judge0Configured: boolean };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "SB";

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0a0f1e] border-r border-slate-800/80">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800/70">
        <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
          <Logo showSubtitle />
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150",
                active
                  ? "bg-indigo-600/15 text-indigo-200 ring-1 ring-indigo-500/30 shadow-sm"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
                )}
              />
              <span className="truncate">{item.label}</span>
              {active && <ChevronRight className="ml-auto h-3.5 w-3.5 text-indigo-400/80" />}
            </Link>
          );
        })}
      </nav>

      {/* Honest integration status */}
      <div className="mx-3 mb-3 rounded-xl border border-slate-800/80 bg-[#0d1426] p-3 text-xs">
        <p className="mb-2 font-medium text-slate-400">Integrations</p>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Gemini AI</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium",
                integrations.geminiConfigured
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-amber-500/15 text-amber-300"
              )}
            >
              {integrations.geminiConfigured ? "Connected" : "Fallback Mode"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Judge0 Runner</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium",
                integrations.judge0Configured
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-slate-700/80 text-slate-300"
              )}
            >
              {integrations.judge0Configured ? "Connected" : "Not Set"}
            </span>
          </div>
        </div>
      </div>

      {/* User profile footer */}
      <div className="border-t border-slate-800/70 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/60 px-3 py-2.5 border border-slate-800/60">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600/25 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-500/30">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-100">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title="Log out"
            className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#070b14]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-800/80 bg-[#070b14]/90 px-4 backdrop-blur-md lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Logo />
          <div className="h-8 w-8 rounded-full bg-indigo-600/25 flex items-center justify-center text-xs font-semibold text-indigo-200 ring-1 ring-indigo-500/30">
            {initials}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
