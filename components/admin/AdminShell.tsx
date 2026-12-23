"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  Boxes,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import type { ApiUser } from "@/lib/api-client";

export type AdminTabId =
  | "overview"
  | "catalog"
  | "inventory"
  | "orders"
  | "users"
  | "messages"
  | "pincodes"
  | "settings"
  | "logs"
  | "audit";

const NAV_ITEMS: Array<{
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders & Fulfillment", icon: Receipt },
  { id: "catalog", label: "Catalog & SKUs", icon: Package },
  { id: "inventory", label: "Inventory Stock", icon: Boxes },
  { id: "users", label: "Users & Access", icon: Users },
  { id: "messages", label: "Inquiries & Routing", icon: MessageSquare },
  { id: "pincodes", label: "Pincodes & Delivery", icon: MapPin },
  { id: "settings", label: "Store Settings", icon: SlidersHorizontal },
  { id: "logs", label: "Payments & Emails", icon: CreditCard },
  { id: "audit", label: "Audit Log", icon: Activity },
];

interface AdminShellProps {
  user: ApiUser;
  activeTab: AdminTabId;
  visibleTabs?: AdminTabId[];
  onSelectTab: (tab: AdminTabId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  onLogout: () => void;
  children: ReactNode;
}

export function AdminShell({
  user,
  activeTab,
  visibleTabs,
  onSelectTab,
  searchQuery,
  onSearchChange,
  onRefresh,
  isRefreshing = false,
  onLogout,
  children,
}: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = visibleTabs
    ? NAV_ITEMS.filter((item) => visibleTabs.includes(item.id))
    : NAV_ITEMS;

  const activeLabel =
    navItems.find((item) => item.id === activeTab)?.label ?? "Overview";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B0D12] text-slate-200">
      <div>
        {/* Brand Block */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                ZUKO OPS
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Admin Console
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close admin sidebar"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Admin sections" className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/12 text-white shadow-xs ring-1 ring-white/15"
                    : "text-slate-400 hover:bg-white/6 hover:text-slate-100"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-emerald-400" : "text-slate-500"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2 border-t border-white/10 p-3">
        <div className="rounded-lg bg-white/5 px-3.5 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {user.full_name}
          </p>
          <p className="truncate text-[11px] text-slate-400">{user.email}</p>
        </div>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-3.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/8 hover:text-white"
        >
          <span>View Public Storefront</span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-800 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                ZUKO / Operations
              </p>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {activeLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search SKU, product, order, user..."
                className="h-10 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs font-medium text-slate-900 outline-none focus:border-slate-900 focus:bg-white lg:w-72"
              />
            </div>

            <button
              type="button"
              onClick={onRefresh}
              aria-label="Refresh admin data"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <span className="hidden rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white md:inline-flex">
              {user.role}
            </span>
          </div>
        </header>

        {/* Operational Main Canvas */}
        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1360px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
