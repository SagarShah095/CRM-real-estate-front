"use client";

import { useState, useEffect, useRef } from "react";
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
  Clock,
  Search,
  List,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  CheckCheck,
} from "lucide-react";

const NAV_CONFIG = [
  { key: "dashboard", label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { key: "tasks", label: "Tasks", href: "/admin/tasks", icon: CheckSquare },
  {
    key: "crm",
    label: "CRM",
    icon: Users,
    children: [
      { label: "Leads", href: "/admin/crm/leads" },
      { label: "Activities", href: "/admin/reports/agent-analysis" },
      { label: "Logs", href: "/admin/reports/communication-logs" },
      { label: "Property", href: "/admin/crm/property" },
      { label: "Projects", href: "/admin/crm/projects" },
    ],
  },
  {
    key: "channel-partners",
    label: "CP",
    icon: Handshake,
    href: "/admin/crm/channel-partner",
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
  const { user, logout, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const {
    tasks,
    announcements,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    apiStatus,
    refreshFromApi,
  } = useDemoData();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  const [expanded, setExpanded] = useState(false); // default slim icon-over-label rail matching reference
  const [mobileOpen, setMobileOpen] = useState(false);
  const [flyoutKey, setFlyoutKey] = useState(null);
  const [flyoutPos, setFlyoutPos] = useState({ top: 72, left: 86 });
  const [openAccordions, setOpenAccordions] = useState(() => {
    const initial = {};
    NAV_CONFIG.forEach((item) => {
      if (item.children?.some((c) => pathname === c.href || pathname.startsWith(`${c.href}/`))) {
        initial[item.key] = true;
      }
    });
    return initial;
  });
  const [globalSearch, setGlobalSearch] = useState("");
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  const railRef = useRef(null);
  const flyoutRef = useRef(null);
  const searchInputRef = useRef(null);
  const announceRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const pendingTaskCount = tasks.filter(
    (t) => t.status === "Pending" || t.status === "Overdue"
  ).length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const displayName = user?.name || user?.email || "User";
  const displayEmail = user?.email || "";
  const displayInitials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Keyboard shortcut Ctrl+Alt+F or / focuses global search
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if ((e.ctrlKey && e.altKey && e.key.toLowerCase() === "f") || (e.key === "/" && tag !== "input" && tag !== "textarea" && tag !== "select")) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setFlyoutKey(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close popovers & flyout on outside click or window resize
  useEffect(() => {
    const handleOutside = (e) => {
      const inRail = railRef.current && railRef.current.contains(e.target);
      const inFlyout = flyoutRef.current && flyoutRef.current.contains(e.target);
      if (!inRail && !inFlyout) setFlyoutKey(null);
      if (announceRef.current && !announceRef.current.contains(e.target)) setShowAnnouncements(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    const handleResize = () => setFlyoutKey(null);
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleGroupToggle = (item, e) => {
    if (expanded) {
      setOpenAccordions((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
      return;
    }
    if (flyoutKey === item.key) {
      setFlyoutKey(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const estimatedHeight = Math.min(46 + item.children.length * 36, Math.round(window.innerHeight * 0.72));
    const maxTop = Math.max(12, window.innerHeight - estimatedHeight - 16);
    const clampedTop = Math.max(12, Math.min(rect.top, maxTop));
    setFlyoutPos({ top: clampedTop, left: rect.right + 8 });
    setFlyoutKey(item.key);
  };

  const activeFlyoutItem = !expanded && flyoutKey
    ? NAV_CONFIG.find((n) => n.key === flyoutKey && n.children?.length)
    : null;

  const isHrefActive = (href) => {
    if (href === "/admin/bookings") return pathname === "/admin/bookings";
    if (href === "/admin/support") return pathname === "/admin/support";
    if (href === "/admin/reports") return pathname === "/admin/reports";
    if (href === "/admin/dashboard") return pathname === "/admin" || pathname === "/admin/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isGroupActive = (item) => item.children?.some((c) => isHrefActive(c.href));

  const handleGlobalSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) {
      router.push("/admin/crm/leads");
      return;
    }
    router.push(`/admin/crm/leads?search=${encodeURIComponent(q)}`);
  };

  const handleConfirmLogout = () => {
    logout();
    setLogoutModal(false);
    toast.info("Signed out of CRM Software.");
    router.push("/login");
  };

  return (
    <div className="min-h-screen w-full flex bg-[#F4F7FA] text-slate-900">
      {/* Desktop Slim Icon-Over-Label Rail Sidebar (Exact Reference Structure, Current Blue/White Palette) */}
      <aside
        ref={railRef}
        className={`hidden lg:flex flex-col bg-white border-r border-slate-200 sticky top-0 h-screen shrink-0 z-30 transition-all duration-200 ${
          expanded ? "w-[228px]" : "w-[78px]"
        }`}
      >
        {/* Logo Box */}
        <div className="h-[58px] border-b border-slate-200/80 flex items-center justify-center px-2 shrink-0">
          <Link href="/admin/dashboard" className="hover:opacity-90 transition-opacity">
            <BrandLogo compact={!expanded} subtitle="Real Estate CRM" />
          </Link>
        </div>

        {/* Navigation Items */}
        <nav
          onScroll={() => {
            if (flyoutKey) setFlyoutKey(null);
          }}
          className="flex-1 overflow-y-auto py-2 px-1.5 space-y-0.5"
        >
          {NAV_CONFIG.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(item.children?.length);
            const active = hasChildren ? isGroupActive(item) : isHrefActive(item.href);
            const isFlyoutOpen = !expanded && flyoutKey === item.key;
            const isAccordionOpen = expanded && Boolean(openAccordions[item.key]);

            if (!hasChildren) {
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setFlyoutKey(null)}
                  className={`group flex transition-all rounded-lg ${
                    expanded
                      ? "flex-row items-center gap-3 px-3 py-2.5 text-[13px]"
                      : "flex-col items-center justify-center gap-1 py-2.5 px-1 text-[10.5px]"
                  } ${
                    active
                      ? "bg-blue-600 text-white font-semibold shadow-sm"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700 font-medium"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="leading-tight truncate">{item.label}</span>
                </Link>
              );
            }

            return (
              <div key={item.key}>
                <button
                  type="button"
                  onClick={(e) => handleGroupToggle(item, e)}
                  aria-expanded={expanded ? isAccordionOpen : isFlyoutOpen}
                  className={`w-full group flex transition-all rounded-lg cursor-pointer ${
                    expanded
                      ? "flex-row items-center justify-between px-3 py-2.5 text-[13px]"
                      : "flex-col items-center justify-center gap-1 py-2.5 px-1 text-[10.5px]"
                  } ${
                    active || isFlyoutOpen
                      ? "bg-blue-600 text-white font-semibold shadow-sm"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700 font-medium"
                  }`}
                >
                  <span
                    className={`flex items-center ${
                      expanded ? "flex-row gap-3 min-w-0" : "flex-col gap-1"
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span className="leading-tight truncate">{item.label}</span>
                  </span>
                  {expanded && (
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform shrink-0 ${
                        isAccordionOpen ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>

                {/* Inline Accordion Submenu when sidebar is expanded */}
                {isAccordionOpen && (
                  <div className="mt-1 ml-4 pl-2.5 border-l-2 border-blue-100 space-y-0.5 py-0.5">
                    {item.children.map((child) => {
                      const subActive = isHrefActive(child.href);
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`block px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                            subActive
                              ? "bg-blue-50 text-blue-700 font-semibold"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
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
      </aside>

      {/* Fixed Floating Flyout Submenu (Rendered OUTSIDE overflow-y-auto nav so it is NEVER clipped!) */}
      {activeFlyoutItem && (
        <div
          ref={flyoutRef}
          style={{ top: flyoutPos.top, left: flyoutPos.left }}
          className="hidden lg:block fixed w-56 bg-white border border-slate-200 rounded-xl shadow-2xl py-2 z-[60] max-h-[75vh] overflow-y-auto"
        >
          <div className="px-3.5 pb-2 mb-1 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">{activeFlyoutItem.label}</span>
            <button
              type="button"
              onClick={() => setFlyoutKey(null)}
              className="p-0.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Close submenu"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="px-1.5 space-y-0.5">
            {activeFlyoutItem.children.map((child) => {
              const subActive = isHrefActive(child.href);
              return (
                <Link
                  key={child.href}
                  href={child.href}
                  onClick={() => setFlyoutKey(null)}
                  className={`block px-3 py-2 rounded-lg text-xs transition-colors ${
                    subActive
                      ? "bg-blue-50 text-blue-700 font-semibold border-l-2 border-blue-600"
                      : "text-slate-700 hover:bg-blue-50/60 hover:text-blue-700 font-medium"
                  }`}
                >
                  {child.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[268px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col">
            <div className="h-[58px] px-4 border-b border-slate-200 flex items-center justify-between">
              <BrandLogo subtitle="Real Estate CRM" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_CONFIG.map((item) => {
                const Icon = item.icon;
                if (!item.children) {
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold ${
                        isHrefActive(item.href)
                          ? "bg-blue-600 text-white"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                }
                return (
                  <div key={item.key} className="pt-1">
                    <p className="flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </p>
                    <div className="ml-6 border-l border-slate-200 pl-2 space-y-0.5">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          className={`block px-3 py-1.5 rounded-lg text-xs ${
                            isHrefActive(child.href)
                              ? "bg-blue-50 text-blue-700 font-semibold"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Sticky Top Navbar (Exact Reference Structure, No Christmas) */}
        <header className="h-[58px] bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden h-8 w-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="hidden lg:inline-flex h-8 w-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 items-center justify-center text-slate-600 cursor-pointer transition-colors"
              aria-label="Toggle sidebar labels"
              title={expanded ? "Switch to compact rail" : "Expand sidebar"}
            >
              <List className="h-4 w-4" />
            </button>

            <span className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-tight truncate">
              {user?.companyName || user?.company || COMPANY_INFO.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Global Search Box */}
            <form
              onSubmit={handleGlobalSearchSubmit}
              className="relative hidden md:block w-64 xl:w-80"
            >
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search leads (Ctrl+Alt+F or /)"
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-all"
              />
            </form>

            {/* Live API Status Badge */}
            {apiStatus === "connected" ? (
              <button
                type="button"
                onClick={refreshFromApi}
                title="Refresh live data"
                className="hidden xl:inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live API
              </button>
            ) : apiStatus === "syncing" ? (
              <span className="hidden xl:inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                Syncing
              </span>
            ) : apiStatus === "error" ? (
              <button
                type="button"
                onClick={refreshFromApi}
                className="hidden xl:inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-rose-50 border border-rose-200 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                Retry API
              </button>
            ) : null}

            {/* Pending Reminders Shortcut */}
            <Link
              href="/admin/tasks"
              className="relative h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors"
              title="Task reminders"
            >
              <Clock className="h-[17px] w-[17px]" />
              {pendingTaskCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600" />
              )}
            </Link>

            {/* Announcements */}
            <div className="relative" ref={announceRef}>
              <button
                type="button"
                onClick={() => {
                  setShowAnnouncements((v) => !v);
                  setShowNotifications(false);
                  setShowProfile(false);
                }}
                className="relative h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer transition-colors"
                title="Announcements"
              >
                <Megaphone className="h-[17px] w-[17px]" />
                {announcements.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600" />
                )}
              </button>
              {showAnnouncements && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 text-xs font-bold text-slate-900">
                    Announcements
                  </div>
                  {announcements.length === 0 ? (
                    <p className="p-4 text-xs text-slate-400 text-center">No announcements.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                      {announcements.map((a) => (
                        <div key={a.id} className="p-3">
                          <p className="text-xs font-semibold text-slate-900">{a.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{a.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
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
                className="relative h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer transition-colors"
                title="Notifications"
              >
                <Bell className="h-[17px] w-[17px]" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    {unreadNotifs > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 cursor-pointer"
                      >
                        <CheckCheck className="h-3 w-3" /> Mark read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-slate-400 text-center">No notifications.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setShowNotifications(false);
                          }}
                          className="block p-3 text-xs hover:bg-slate-50"
                        >
                          <p className="font-medium text-slate-800">{n.title}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{n.time}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Pill */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setShowProfile((v) => !v);
                  setShowAnnouncements(false);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="h-7 w-7 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {displayInitials}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                  {displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{displayEmail}</p>
                  </div>
                  <Link
                    href="/admin/support/profile"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    Profile
                  </Link>
                  <Link
                    href="/admin/manage/settings"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    Settings
                  </Link>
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
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-3 sm:p-4 lg:p-5 w-full">{children}</main>
      </div>

      <ConfirmationModal
        isOpen={logoutModal}
        onClose={() => setLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        title="Sign Out of CRM Software"
        message="Are you sure you want to sign out?"
        confirmText="Logout"
        variant="danger"
      />
    </div>
  );
}
