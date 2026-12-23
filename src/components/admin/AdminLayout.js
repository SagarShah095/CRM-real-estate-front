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
      { label: "Property", href: "/admin/crm/property" },
      { label: "Projects", href: "/admin/crm/projects" },
    ],
  },
  {
    key: "channel-partners",
    label: "Channel Partners",
    href: "/admin/crm/channel-partner",
    icon: Handshake,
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
    label: "Reports",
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

  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  const announceRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const pendingTaskCount = tasks.filter(
    (t) => t.status === "Pending" || t.status === "Overdue"
  ).length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const displayName = user?.name || "Aarav Mehta";
  const displayEmail = user?.email || "admin@CRM Software.demo";
  const displayInitials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Determine active group from pathname so it stays open automatically without an effect
  const activeGroupKey =
    pathname.startsWith("/admin/crm/leads") ||
    pathname.startsWith("/admin/crm/property") ||
    pathname.startsWith("/admin/crm/projects")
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

  // Close popovers on outside click
  useEffect(() => {
    const handleOutside = (e) => {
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
    toast.info("Signed out of CRM Software demo session.");
    router.push("/login");
  };

  const renderNavItems = (isMobile = false) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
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
              } py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                active
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25 font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? "text-white" : "text-slate-500 group-hover:text-blue-600"
                  }`}
                />
                {!isRail && <span className="truncate">{item.label}</span>}
              </span>
              {!isRail && item.badgeKey === "tasks" && pendingTaskCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-blue-50 text-blue-700"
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
              } py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
                active
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active
                      ? "text-blue-600"
                      : "text-slate-500 group-hover:text-blue-600"
                  }`}
                />
                {!isRail && <span className="truncate">{item.label}</span>}
              </span>
              {!isRail && (
                <ChevronDown
                  className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {!isRail && isOpen && (
              <div className="mt-1 ml-5 pl-3 border-l border-slate-200 space-y-0.5">
                {item.children.map((child) => {
                  const subActive = isHrefActive(child.href);
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => isMobile && setMobileOpen(false)}
                      className={`block px-3 py-1.5 rounded-lg text-xs transition-all truncate ${
                        subActive
                          ? "bg-blue-600 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium"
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
    <div className="min-h-screen w-full flex bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-slate-200/90 sticky top-0 h-screen shrink-0 transition-all duration-200 z-30 ${
          collapsed ? "w-[74px]" : "w-[252px]"
        }`}
      >
        <div
          className={`h-16 border-b border-slate-100 flex items-center shrink-0 ${
            collapsed ? "justify-center px-2" : "px-5 justify-between"
          }`}
        >
          <Link href="/admin/dashboard" className="hover:opacity-90 transition-opacity">
            <BrandLogo compact={collapsed} subtitle="Enterprise CRM" />
          </Link>
        </div>

        {renderNavItems(false)}

        <div className="p-3 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className={`w-full flex items-center ${
              collapsed ? "justify-center" : "gap-2.5 px-3"
            } py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer`}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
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

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col">
            <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <Link href="/admin/dashboard" onClick={() => setMobileOpen(false)}>
                <BrandLogo subtitle="Enterprise CRM" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavItems(true)}
            <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400 text-center">
              © 2026 CRM Software · Demo Frontend
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop Toggle */}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden lg:inline-flex p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Toggle sidebar"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <div className="min-w-0 flex items-center gap-2.5">
              <div className="lg:hidden">
                <BrandLogo compact subtitle="" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate leading-tight">
                  {COMPANY_INFO.name}
                </p>
                <p className="text-[11px] text-slate-500 hidden sm:block truncate leading-tight mt-0.5">
                  RERA: {COMPANY_INFO.rera} · {COMPANY_INFO.city}
                </p>
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-[10px] font-semibold text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              Demo Mode
            </span>

            {/* Announcements */}
            <div className="relative" ref={announceRef}>
              <button
                type="button"
                onClick={() => {
                  setShowAnnouncements((v) => !v);
                  setShowNotifications(false);
                  setShowProfile(false);
                }}
                className="relative p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                aria-label="Announcements"
                title="Announcements"
              >
                <AnnounceIcon className="h-[18px] w-[18px]" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600" />
              </button>
              {showAnnouncements && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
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
                className="relative p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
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
                className="flex items-center gap-2.5 py-1 px-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="relative h-8 w-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {displayInitials}
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                    <span className="max-w-[120px] truncate">{displayName}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {user?.designation || "Admin"}
                  </p>
                </div>
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-50">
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
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    href="/admin/manage/settings"
                    onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    <span>Settings</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      const dest = switchDemoPortal("super-admin");
                      setShowProfile(false);
                      toast.info("Switched to Super Admin Console (demo).");
                      router.push(dest);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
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
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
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

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>

        {/* Subtle Footer */}
        <footer className="px-4 sm:px-6 py-3 border-t border-slate-200/70 bg-white/60 text-[11px] text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 CRM Software · Client Admin Portal</span>
          <span>Frontend-only demo · Changes saved locally in your browser</span>
        </footer>
      </div>

      {/* Logout Confirmation */}
      <ConfirmationModal
        isOpen={logoutModal}
        onClose={() => setLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        title="Sign Out of CRM Software"
        message="Are you sure you want to end your current demo session?"
        confirmText="Logout"
        variant="danger"
      />
    </div>
  );
}
