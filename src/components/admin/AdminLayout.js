"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import BrandLogo from "@/components/ui/BrandLogo";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import { COMPANY_INFO, REPORT_DEFINITIONS } from "@/data/mockData";
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  Handshake,
  CalendarCheck,
  Megaphone,
  Wallet,
  BarChart3,
  Settings,
  LifeBuoy,
  Bell,
  Megaphone as AnnounceIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  CheckCheck,
  RotateCcw,
  ShieldCheck,
  Search,
  Building2,
} from "lucide-react";

const NAV_CONFIG = [
  { key: "dashboard", label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { key: "tasks", label: "Tasks", href: "/admin/tasks", icon: CheckSquare, badgeKey: "tasks" },
  {
    key: "crm",
    label: "CRM",
    icon: Users,
    children: [
      { label: "Leads", href: "/admin/crm/leads" },
      { label: "Channel Partner", href: "/admin/crm/channel-partner" },
      { label: "Property", href: "/admin/crm/property" },
      { label: "Projects", href: "/admin/crm/projects" },
    ],
  },
  {
    key: "bookings",
    label: "Bookings",
    icon: CalendarCheck,
    children: [
      { label: "Booked List", href: "/admin/bookings" },
      { label: "Deals", href: "/admin/bookings/deals" },
      { label: "Received Payments", href: "/admin/bookings/payments" },
    ],
  },
  { key: "campaign", label: "Campaign", href: "/admin/campaign", icon: Megaphone },
  { key: "accounts", label: "Accounts", href: "/admin/accounts", icon: Wallet },
  {
    key: "reports",
    label: "Report",
    icon: BarChart3,
    children: [
      { label: "All Reports Hub", href: "/admin/reports" },
      ...REPORT_DEFINITIONS.map((r) => ({
        label: r.title,
        href: `/admin/reports/${r.slug}`,
      })),
    ],
  },
  {
    key: "manage",
    label: "Manage",
    icon: Settings,
    children: [
      { label: "Users & Teams", href: "/admin/manage/users" },
      { label: "Settings", href: "/admin/manage/settings" },
    ],
  },
  {
    key: "support",
    label: "Support",
    icon: LifeBuoy,
    children: [
      { label: "Dashboard", href: "/admin/support" },
      { label: "Create Ticket", href: "/admin/support/create" },
      { label: "My Tickets", href: "/admin/support/tickets" },
      { label: "Solved", href: "/admin/support/solved" },
      { label: "Book a Call", href: "/admin/support/book-call" },
      { label: "CRM Academy", href: "/admin/support/academy" },
      { label: "Profile", href: "/admin/support/profile" },
    ],
  },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname() || "/admin/dashboard";
  const router = useRouter();
  const { user, logout, switchDemoPortal } = useAuth();
  const { toast } = useToast();
  const {
    leads,
    projects,
    channelPartners,
    tasks,
    announcements,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoData,
  } = useDemoData();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState({
    crm: true,
    bookings: false,
    reports: false,
    manage: false,
    support: false,
  });

  const [globalQuery, setGlobalQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  const searchRef = useRef(null);
  const announceRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const pendingTaskCount = tasks.filter(
    (t) => t.status === "Pending" || t.status === "Overdue"
  ).length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const displayName = user?.name || "Aarav Mehta";
  const displayCompany = user?.company || COMPANY_INFO.name;
  const displayEmail = user?.email || "admin@crmsoftware.demo";
  const displayInitials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Global quick search results
  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const matchedLeads = (leads || [])
      .filter(
        (l) =>
          l.name?.toLowerCase().includes(q) ||
          l.project?.toLowerCase().includes(q) ||
          l.mobile?.toLowerCase().includes(q) ||
          l.id?.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((l) => ({
        id: l.id,
        title: l.name,
        subtitle: `${l.project} · ${l.stage}`,
        type: "Lead",
        href: `/admin/crm/leads/${l.id}`,
        icon: Users,
      }));
    const matchedProjects = (projects || [])
      .filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.location?.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: `${p.location} · ${p.config}`,
        type: "Project",
        href: "/admin/crm/projects",
        icon: Building2,
      }));
    const matchedPartners = (channelPartners || [])
      .filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.owner?.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .map((c) => ({
        id: c.id,
        title: c.name,
        subtitle: `${c.owner} · ${c.category}`,
        type: "Partner",
        href: `/admin/crm/channel-partner/${c.id}`,
        icon: Handshake,
      }));
    return [...matchedLeads, ...matchedProjects, ...matchedPartners];
  }, [globalQuery, leads, projects, channelPartners]);

  // Active submenu group from route
  const activeGroupKey =
    pathname.startsWith("/admin/crm")
      ? "crm"
      : pathname.startsWith("/admin/bookings")
      ? "bookings"
      : pathname.startsWith("/admin/reports")
      ? "reports"
      : pathname.startsWith("/admin/manage")
      ? "manage"
      : pathname.startsWith("/admin/support")
      ? "support"
      : null;

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (announceRef.current && !announceRef.current.contains(e.target)) {
        setShowAnnouncements(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const isHrefActive = (href) => {
    if (href === "/admin/bookings") return pathname === "/admin/bookings";
    if (href === "/admin/support") return pathname === "/admin/support";
    if (href === "/admin/reports") return pathname === "/admin/reports";
    if (href === "/admin/dashboard") {
      return pathname === "/admin" || pathname === "/admin/dashboard";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isGroupActive = (item) =>
    item.children?.some((c) => isHrefActive(c.href));

  const toggleGroup = (key) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenMenus((p) => ({ ...p, [key]: true }));
      return;
    }
    setOpenMenus((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleConfirmLogout = () => {
    logout();
    setLogoutModal(false);
    toast.info("Signed out of RealtyCRM session.");
    router.push("/login");
  };

  const renderNavItems = (isMobile = false) => (
    <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-1">
      {NAV_CONFIG.map((item) => {
        const Icon = item.icon;
        const hasChildren = Boolean(item.children?.length);
        const active = hasChildren ? isGroupActive(item) : isHrefActive(item.href);
        const isOpen = Boolean(openMenus[item.key] || activeGroupKey === item.key);
        const isRail = collapsed && !isMobile;

        if (!hasChildren) {
          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => isMobile && setMobileOpen(false)}
              title={isRail ? item.label : undefined}
              className={`group flex items-center ${
                isRail ? "justify-center px-0" : "justify-between px-3"
              } py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                active
                  ? "bg-[#2563EB] text-white shadow-sm shadow-blue-900/40 font-semibold"
                  : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? "text-white" : "text-slate-400 group-hover:text-white"
                  }`}
                />
                {!isRail && <span className="truncate">{item.label}</span>}
              </span>
              {!isRail && item.badgeKey === "tasks" && pendingTaskCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {pendingTaskCount}
                </span>
              )}
            </Link>
          );
        }

        return (
          <div key={item.key}>
            <button
              type="button"
              onClick={() => toggleGroup(item.key)}
              title={isRail ? item.label : undefined}
              className={`w-full group flex items-center ${
                isRail ? "justify-center px-0" : "justify-between px-3"
              } py-2.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
                active
                  ? "bg-white/[0.08] text-white font-semibold"
                  : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active
                      ? "text-[#60A5FA]"
                      : "text-slate-400 group-hover:text-white"
                  }`}
                />
                {!isRail && <span className="truncate">{item.label}</span>}
              </span>
              {!isRail && (
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-slate-300" : ""
                  }`}
                />
              )}
            </button>

            {!isRail && isOpen && (
              <div className="mt-1 ml-7 space-y-0.5 pb-1">
                {item.children.map((child) => {
                  const subActive = isHrefActive(child.href);
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => isMobile && setMobileOpen(false)}
                      className={`block px-3 py-1.5 rounded-md text-[12.5px] transition-all truncate ${
                        subActive
                          ? "bg-[#2563EB]/20 text-[#60A5FA] font-semibold"
                          : "text-slate-400 hover:text-white hover:bg-white/[0.04] font-normal"
                      }`}
                    >
                      {child.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen w-full flex bg-[#F4F6FA] text-slate-900">
      {/* Desktop Dark Navy Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#0F172A] text-slate-200 sticky top-0 h-screen shrink-0 transition-all duration-200 z-30 border-r border-slate-800/80 ${
          collapsed ? "w-[74px]" : "w-[244px]"
        }`}
      >
        <div
          className={`h-16 flex items-center shrink-0 border-b border-slate-800/70 ${
            collapsed ? "justify-center px-2" : "px-5 justify-between"
          }`}
        >
          <Link href="/admin/dashboard" className="hover:opacity-90 transition-opacity">
            <BrandLogo dark compact={collapsed} />
          </Link>
        </div>

        {renderNavItems(false)}

        <div className="p-3.5 border-t border-slate-800/80 shrink-0 space-y-2">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className={`w-full flex items-center ${
              collapsed ? "justify-center" : "gap-2 px-2.5"
            } py-1.5 rounded-lg text-[11px] font-medium text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer`}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
          {!collapsed && (
            <p className="px-2 text-[10.5px] leading-relaxed text-slate-500">
              © 2026 RealtyCRM. All rights reserved.
            </p>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[264px] max-w-[85vw] bg-[#0F172A] text-slate-200 h-full shadow-2xl flex flex-col">
            <div className="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between shrink-0">
              <Link href="/admin/dashboard" onClick={() => setMobileOpen(false)}>
                <BrandLogo dark />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavItems(true)}
            <div className="p-4 border-t border-slate-800/80 text-[11px] text-slate-500">
              © 2026 RealtyCRM. All rights reserved.
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Crisp White Top Header */}
        <header className="h-16 bg-white border-b border-[#E5EAF2] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          {/* Left: Mobile Menu + Company Title & Welcome */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="text-[13px] sm:text-sm font-bold text-slate-900 uppercase tracking-tight truncate leading-tight">
                {displayCompany}
              </p>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate leading-tight mt-0.5">
                Welcome back, {displayName}!
              </p>
            </div>
          </div>

          {/* Center: Global Search Bar */}
          <div className="hidden md:block flex-1 max-w-md mx-4 relative" ref={searchRef}>
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search leads, contacts, projects..."
                className="w-full pl-10 pr-8 py-2 rounded-lg bg-[#F4F6FA] border border-[#E5EAF2] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 text-xs text-slate-800 placeholder-slate-400 focus:outline-none transition-all"
              />
              {globalQuery && (
                <button
                  type="button"
                  onClick={() => setGlobalQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {searchOpen && globalQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#E5EAF2] rounded-xl shadow-xl overflow-hidden z-50">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-slate-500">
                    No matches for &ldquo;{globalQuery}&rdquo;
                  </p>
                ) : (
                  <div className="py-1.5 divide-y divide-slate-100">
                    {searchResults.map((res) => {
                      const RIcon = res.icon;
                      return (
                        <Link
                          key={`${res.type}-${res.id}`}
                          href={res.href}
                          onClick={() => {
                            setSearchOpen(false);
                            setGlobalQuery("");
                          }}
                          className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
                        >
                          <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <RIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {res.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {res.subtitle}
                            </p>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {res.type}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Announcements */}
            <div className="relative" ref={announceRef}>
              <button
                type="button"
                onClick={() => {
                  setShowAnnouncements((v) => !v);
                  setShowNotifications(false);
                  setShowProfile(false);
                }}
                className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Announcements"
                title="Announcements"
              >
                <AnnounceIcon className="h-[18px] w-[18px]" />
              </button>
              {showAnnouncements && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#E5EAF2] rounded-xl shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900">
                      Announcements
                    </p>
                    <span className="text-[10px] font-semibold text-blue-600">
                      {announcements.length} updates
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {announcements.map((a) => (
                      <div key={a.id} className="p-3.5 hover:bg-slate-50">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-900">
                            {a.title}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {a.date}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {a.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setShowNotifications((v) => !v);
                  setShowAnnouncements(false);
                  setShowProfile(false);
                }}
                className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-[#E5EAF2] rounded-xl shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900">
                      Notifications
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        markAllNotificationsRead();
                        toast.success("All notifications marked as read.");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark read
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href}
                        onClick={() => {
                          markNotificationRead(n.id);
                          setShowNotifications(false);
                        }}
                        className={`block p-3.5 transition-colors hover:bg-slate-50 ${
                          !n.read ? "bg-blue-50/40" : ""
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                              !n.read ? "bg-blue-600" : "bg-slate-300"
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-800 leading-snug">
                              {n.title}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              {n.time}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative pl-2 border-l border-slate-200" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setShowProfile((v) => !v);
                  setShowAnnouncements(false);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2.5 py-1 px-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="relative h-8 w-8 rounded-full bg-[#0F172A] text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {displayInitials}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                    <span className="max-w-[120px] truncate">{displayName}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </p>
                  <p className="text-[10.5px] font-medium text-emerald-600 flex items-center gap-1 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Online
                  </p>
                </div>
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5EAF2] rounded-xl shadow-xl p-1.5 z-50">
                  <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {displayEmail}
                    </p>
                  </div>

                  <Link
                    href="/admin/support/profile"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    href="/admin/manage/settings"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    <span>Settings</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const dest = switchDemoPortal("super-admin");
                      setShowProfile(false);
                      toast.info("Switched to Super Admin Console.");
                      router.push(dest);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                    <span>Open Super Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setShowProfile(false);
                      toast.success("Demo data reset to defaults.");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 text-slate-400" />
                    <span>Reset Demo Data</span>
                  </button>

                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfile(false);
                        setLogoutModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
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

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Logout Confirmation */}
      <ConfirmationModal
        isOpen={logoutModal}
        onClose={() => setLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        title="Sign Out of RealtyCRM"
        message="Are you sure you want to end your current session?"
        confirmText="Logout"
        variant="danger"
      />
    </div>
  );
}
