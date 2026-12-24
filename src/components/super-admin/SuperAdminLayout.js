"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useDemoData } from "@/context/DemoDataContext";
import BrandLogo from "@/components/ui/BrandLogo";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  LayoutDashboard,
  Building2,
  KeyRound,
  CreditCard,
  LifeBuoy,
  UsersRound,
  Settings,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Shield,
} from "lucide-react";

export default function SuperAdminLayout({ children, breadcrumb = "HQ Console" }) {
  const pathname = usePathname() || "/super-admin/dashboard";
  const router = useRouter();
  const { user, logout, isLoading: authLoading, isSuperAdmin } = useAuth();
  const { tenants, tickets, apiStatus, refreshFromApi } = useDemoData();

  useEffect(() => {
    if (!authLoading && (!user || !isSuperAdmin)) {
      router.replace("/login?portal=super-admin");
    }
  }, [authLoading, user, isSuperAdmin, router]);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const openTicketCount = tickets.filter((t) => t.status !== "Solved").length;
  const displayName = user?.name || user?.email || "Super Admin";
  const displayEmail = user?.email || "";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sections = [
    {
      heading: "Platform",
      items: [
        { name: "Command Center", href: "/super-admin/dashboard", icon: LayoutDashboard },
        { name: "Client Companies", href: "/super-admin/tenants", icon: Building2, badge: tenants.length || undefined },
        { name: "Feature Licensing", href: "/super-admin/licensing", icon: KeyRound },
        { name: "Billing & Invoices", href: "/super-admin/billing", icon: CreditCard },
        { name: "Client Support", href: "/super-admin/support", icon: LifeBuoy, badge: openTicketCount || undefined },
        { name: "Internal Team", href: "/super-admin/team", icon: UsersRound },
      ],
    },
    {
      heading: "Control & Security",
      items: [
        { name: "Global Settings", href: "/super-admin/settings", icon: Settings },
        { name: "Security & Audit", href: "/super-admin/security", icon: ShieldCheck },
      ],
    },
  ];

  const renderLinks = (isMobile = false) => {
    const rail = collapsed && !isMobile;
    return (
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {sections.map((section) => (
          <div key={section.heading}>
            {!rail && (
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {section.heading}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobile && setMobileOpen(false)}
                    title={rail ? item.name : undefined}
                    className={`group relative flex items-center ${
                      rail ? "justify-center px-0" : "justify-between px-3"
                    } py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                      active
                        ? "bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-950/60"
                        : "text-slate-400 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 ${
                          active
                            ? "text-white"
                            : "text-slate-500 group-hover:text-indigo-400"
                        }`}
                      />
                      {!rail && <span className="truncate">{item.name}</span>}
                    </span>
                    {!rail && item.badge !== undefined && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-800 text-indigo-300 border border-slate-700"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    );
  };

  return (
    <div className="min-h-screen w-full flex bg-[#EEF2F6] text-slate-900">
      {/* Desktop Dark Executive Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#0B1120] border-r border-slate-800/90 sticky top-0 h-screen shrink-0 transition-all duration-200 z-30 ${
          collapsed ? "w-[74px]" : "w-[264px]"
        }`}
      >
        <div
          className={`h-16 border-b border-slate-800/90 flex items-center shrink-0 ${
            collapsed ? "justify-center px-2" : "px-5 justify-between"
          }`}
        >
          <Link href="/super-admin/dashboard" className="hover:opacity-90 transition-opacity">
            <BrandLogo dark compact={collapsed} subtitle="HQ Control Plane" />
          </Link>
          {!collapsed && (
            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/30 text-[9px] font-bold uppercase tracking-wider text-indigo-300">
              HQ
            </span>
          )}
        </div>

        {renderLinks(false)}

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800/90 shrink-0 space-y-2">
          {!collapsed && (
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
                <Shield className="h-4 w-4" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-bold text-white truncate">Owner Access</p>
                <p className="text-[10px] text-slate-400 truncate">Multi-Tenant Control</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className={`w-full flex items-center ${
              collapsed ? "justify-center" : "gap-2.5 px-3"
            } py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer`}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Dark Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[85vw] bg-[#0B1120] border-r border-slate-800 h-full shadow-2xl flex flex-col">
            <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between">
              <BrandLogo dark subtitle="HQ Control Plane" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(true)}
            <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 text-center">
              CRM Software · Super Admin HQ
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Distinct Top Bar with Indigo Accent Line */}
        <header className="h-16 bg-white border-b border-slate-200 border-t-[3px] border-t-indigo-600 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200/80 text-[10px] font-bold uppercase tracking-wider text-indigo-700 shrink-0">
                <ShieldCheck className="h-3.5 w-3.5" />
                Super Admin HQ
              </span>
              <p className="text-xs font-semibold text-slate-600 truncate">
                {breadcrumb}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {apiStatus === "connected" ? (
              <button
                type="button"
                onClick={refreshFromApi}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live API Connected
              </button>
            ) : apiStatus === "syncing" ? (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                Syncing...
              </span>
            ) : apiStatus === "error" ? (
              <button
                type="button"
                onClick={refreshFromApi}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                API Retry
              </button>
            ) : null}

            <div className="relative pl-2 border-l border-slate-200" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2.5 py-1 px-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <div className="h-8 w-8 rounded-lg bg-[#0B1120] text-indigo-300 border border-slate-700 font-bold text-xs flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                    <span>{displayName}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </p>
                  <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wide">
                    Super Admin
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900">{displayName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{displayEmail}</p>
                  </div>
                  <Link
                    href="/super-admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    <span>Global Settings</span>
                  </Link>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setLogoutOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>

        <footer className="px-4 sm:px-6 py-3 border-t border-slate-200 bg-white/70 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 CRM Software · Super Admin HQ Control Plane</span>
          <span>Connected to live backend API</span>
        </footer>
      </div>

      <ConfirmationModal
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={() => {
          logout();
          setLogoutOpen(false);
          router.push("/login?portal=super-admin");
        }}
        title="Sign Out of Super Admin HQ"
        message="Are you sure you want to sign out of the Super Admin console?"
        confirmText="Logout"
        variant="danger"
      />
    </div>
  );
}
