"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TEAMS, TODAY_ISO, TARGETS_DATA } from "@/data/mockData";
import { formatINR, downloadCSV } from "@/utils/formatters";
import { Card, KpiCard, PageHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Select } from "@/components/ui/FormFields";
import { DonutChart, ProgressBar, BarChart } from "@/components/ui/Charts";
import EmptyState from "@/components/ui/EmptyState";
import {
  Users,
  Sparkles,
  Repeat,
  AlertCircle,
  UserX,
  CalendarDays,
  CheckSquare,
  MapPin,
  PhoneCall,
  PhoneIncoming,
  Handshake,
  Contact,
  Video,
  Download,
  Plus,
  Target,
  ArrowRight,
  Clock,
} from "lucide-react";

export default function AdminDashboardView() {
  const router = useRouter();
  const { toast } = useToast();
  const { leads, tasks, siteVisits, agents } = useDemoData();

  const [activityTeam, setActivityTeam] = useState("All Teams");
  const [activityAgent, setActivityAgent] = useState("All Agents");
  const [targetAgent, setTargetAgent] = useState("All Agents");
  const [targetMonth, setTargetMonth] = useState("2026-12");

  // Filter lists for Activity Report
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (activityTeam !== "All Teams" && l.team !== activityTeam) return false;
      if (activityAgent !== "All Agents" && l.assignedTo !== activityAgent) return false;
      return true;
    });
  }, [leads, activityTeam, activityAgent]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (activityTeam !== "All Teams" && t.team !== activityTeam) return false;
      if (activityAgent !== "All Agents" && t.assignedTo !== activityAgent) return false;
      return true;
    });
  }, [tasks, activityTeam, activityAgent]);

  const filteredVisits = useMemo(() => {
    return siteVisits.filter((v) => {
      if (activityTeam !== "All Teams" && v.team !== activityTeam) return false;
      if (activityAgent !== "All Agents" && v.assignedTo !== activityAgent) return false;
      return true;
    });
  }, [siteVisits, activityTeam, activityAgent]);

  // All Leads KPIs
  const totalLeads = filteredLeads.length;
  const freshLeads = filteredLeads.filter((l) => l.leadType === "Fresh").length;
  const returningLeads = filteredLeads.filter((l) => l.leadType === "Returning").length;
  const untouchedLeads = filteredLeads.filter((l) => l.untouched).length;
  const unassignedLeads = filteredLeads.filter(
    (l) => !l.assignedTo || l.assignedTo === "Unassigned"
  ).length;

  // Today's Leads KPIs
  const todayLeads = filteredLeads.filter((l) => l.createdDate === TODAY_ISO);
  const todayFresh = todayLeads.filter((l) => l.leadType === "Fresh").length;
  const todayReturning = todayLeads.filter((l) => l.leadType === "Returning").length;
  const todayTasks = filteredTasks.filter((t) => t.scheduleDate === TODAY_ISO).length;
  const todayVisits = filteredVisits.filter((v) => v.scheduleDate === TODAY_ISO).length;

  // Today's Activities Report Metrics
  const scaleFactor =
    activityAgent !== "All Agents" ? 0.3 : activityTeam !== "All Teams" ? 0.55 : 1;
  const activityStats = [
    {
      label: "Tasks",
      value: todayTasks,
      icon: CheckSquare,
      accent: "bg-blue-50 text-blue-600",
      href: "/admin/tasks?tab=tasks",
    },
    {
      label: "Meetings",
      value: Math.max(
        filteredTasks.filter((t) => t.category === "Meeting").length,
        Math.round(3 * scaleFactor)
      ),
      icon: Video,
      accent: "bg-indigo-50 text-indigo-600",
      href: "/admin/tasks?tab=tasks&category=Meeting",
    },
    {
      label: "Site Visits Scheduled",
      value: filteredVisits.filter((v) => v.siteVisitStatus === "Scheduled").length,
      icon: MapPin,
      accent: "bg-violet-50 text-violet-600",
      href: "/admin/tasks?tab=site-visit",
    },
    {
      label: "Site Visits Completed",
      value: filteredVisits.filter((v) => v.siteVisitStatus === "Completed").length,
      icon: CalendarDays,
      accent: "bg-emerald-50 text-emerald-600",
      href: "/admin/tasks?tab=site-visit",
    },
    {
      label: "Total Offline Calls",
      value: Math.round(48 * scaleFactor),
      icon: PhoneCall,
      accent: "bg-sky-50 text-sky-600",
      href: "/admin/reports/offline-calls",
    },
    {
      label: "Total IVR Calls",
      value: Math.round(36 * scaleFactor),
      icon: PhoneIncoming,
      accent: "bg-cyan-50 text-cyan-600",
      href: "/admin/reports/virtual-calls",
    },
    {
      label: "Calls To Lead",
      value: Math.round(54 * scaleFactor),
      icon: Users,
      accent: "bg-blue-50 text-blue-600",
      href: "/admin/reports/call-analysis",
    },
    {
      label: "Calls To Contact",
      value: Math.round(18 * scaleFactor),
      icon: Contact,
      accent: "bg-amber-50 text-amber-600",
      href: "/admin/reports/communication-logs",
    },
    {
      label: "Calls To Channel Partner",
      value: Math.round(12 * scaleFactor),
      icon: Handshake,
      accent: "bg-rose-50 text-rose-600",
      href: "/admin/reports/cp-activity",
    },
  ];

  // Lead Stage Donut Data
  const stageChartData = useMemo(() => {
    const map = [
      { label: "Fresh", color: "#2563eb" },
      { label: "Contacted", color: "#0ea5e9" },
      { label: "Qualified", color: "#6366f1" },
      { label: "Site Visit Scheduled", color: "#8b5cf6" },
      { label: "Negotiation", color: "#f59e0b" },
      { label: "Booked", color: "#10b981" },
    ];
    return map
      .map((s) => ({
        ...s,
        value: filteredLeads.filter((l) => l.stage === s.label).length,
      }))
      .filter((s) => s.value > 0);
  }, [filteredLeads]);

  // Target vs Achievement
  const currentTarget = TARGETS_DATA[targetMonth]?.[targetAgent] || null;
  const targetPct = currentTarget
    ? Math.round((currentTarget.achieved / currentTarget.target) * 100)
    : 0;

  const monthlyBarData = [
    { label: "Jul", value: 185, secondary: 162 },
    { label: "Aug", value: 210, secondary: 194 },
    { label: "Sep", value: 225, secondary: 218 },
    { label: "Oct", value: 240, secondary: 230 },
    { label: "Nov", value: 250, secondary: 238 },
    { label: "Dec", value: 280, secondary: 215 },
  ];

  const recentFeed = useMemo(() => {
    const items = [
      {
        id: "r1",
        title: "Aarav Mehta scheduled site visit for Rahul Mehta",
        meta: "Crest Residency · 12 min ago",
        icon: MapPin,
        color: "bg-violet-50 text-violet-600",
        href: "/admin/tasks?tab=site-visit",
      },
      {
        id: "r2",
        title: "New lead captured via Google Ads: Kunal Shah",
        meta: "Emerald Heights · 34 min ago",
        icon: Users,
        color: "bg-blue-50 text-blue-600",
        href: "/admin/crm/leads/LD-5005",
      },
      {
        id: "r3",
        title: "Booking token cleared for Harshad Patel",
        meta: "BK-2026-101 · 1 hr ago",
        icon: CheckSquare,
        color: "bg-emerald-50 text-emerald-600",
        href: "/admin/bookings/payments",
      },
      {
        id: "r4",
        title: "Follow-up task overdue: Manish Tiwari",
        meta: "UrbanNest Brokers · 2 hrs ago",
        icon: Clock,
        color: "bg-rose-50 text-rose-600",
        href: "/admin/tasks",
      },
    ];
    return items;
  }, []);

  const handleExportSummary = () => {
    downloadCSV("CRM Software-dashboard-summary.csv", [
      { Metric: "Total Leads", Value: totalLeads },
      { Metric: "Fresh Leads", Value: freshLeads },
      { Metric: "Returning Leads", Value: returningLeads },
      { Metric: "Untouched Leads", Value: untouchedLeads },
      { Metric: "Unassigned Leads", Value: unassignedLeads },
      { Metric: "Today's Leads", Value: todayLeads.length },
      { Metric: "Today's Tasks", Value: todayTasks },
      { Metric: "Today's Site Visits", Value: todayVisits },
    ]);
    toast.success("Dashboard summary exported as CSV.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Real-time overview of leads, daily sales activities, site visits, and targets."
        badge="Dec 23, 2026"
        actions={
          <>
            <Button variant="secondary" size="md" onClick={handleExportSummary}>
              <Download className="h-3.5 w-3.5" />
              <span>Export Summary</span>
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => router.push("/admin/crm/leads?action=new")}
            >
              <Plus className="h-4 w-4" />
              <span>Add Lead</span>
            </Button>
          </>
        }
      />

      {/* Global Activity Team & Agent Filters */}
      <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs font-semibold text-slate-700">
          Filter dashboard metrics by Team or Sales Agent
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={activityTeam}
            onChange={(e) => setActivityTeam(e.target.value)}
            options={["All Teams", ...TEAMS]}
            className="w-44"
          />
          <Select
            value={activityAgent}
            onChange={(e) => setActivityAgent(e.target.value)}
            options={["All Agents", ...agents.map((a) => a.name)]}
            className="w-44"
          />
          {(activityTeam !== "All Teams" || activityAgent !== "All Agents") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActivityTeam("All Teams");
                setActivityAgent("All Agents");
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </Card>

      {/* Section 1: All Leads KPIs */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">All Leads</h2>
          <Link
            href="/admin/crm/leads"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            View all leads
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          <KpiCard
            label="Total Leads"
            value={totalLeads}
            sublabel="All active pipeline"
            icon={Users}
            accent="blue"
            href="/admin/crm/leads"
          />
          <KpiCard
            label="Fresh Leads"
            value={freshLeads}
            sublabel="First-time inquiries"
            icon={Sparkles}
            accent="sky"
            href="/admin/crm/leads?type=Fresh"
          />
          <KpiCard
            label="Returning Leads"
            value={returningLeads}
            sublabel="Re-engaged prospects"
            icon={Repeat}
            accent="indigo"
            href="/admin/crm/leads?type=Returning"
          />
          <KpiCard
            label="Untouched Leads"
            value={untouchedLeads}
            sublabel="Needs first contact"
            icon={AlertCircle}
            accent="amber"
            href="/admin/crm/leads?filter=untouched"
          />
          <KpiCard
            label="Unassigned Leads"
            value={unassignedLeads}
            sublabel="Awaiting agent"
            icon={UserX}
            accent="rose"
            href="/admin/crm/leads?filter=unassigned"
          />
        </div>
      </section>

      {/* Section 2: Today's Leads */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Today&apos;s Leads</h2>
          <span className="text-[11px] font-medium text-slate-500">
            Updated for {TODAY_ISO}
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          <KpiCard
            label="Today's Leads"
            value={todayLeads.length}
            icon={CalendarDays}
            accent="blue"
            href="/admin/crm/leads?date=today"
          />
          <KpiCard
            label="Fresh Leads"
            value={todayFresh}
            icon={Sparkles}
            accent="emerald"
            href="/admin/crm/leads?type=Fresh&date=today"
          />
          <KpiCard
            label="Returning Leads"
            value={todayReturning}
            icon={Repeat}
            accent="indigo"
            href="/admin/crm/leads?type=Returning&date=today"
          />
          <KpiCard
            label="Tasks"
            value={todayTasks}
            icon={CheckSquare}
            accent="amber"
            href="/admin/tasks?tab=tasks"
          />
          <KpiCard
            label="Site Visits"
            value={todayVisits}
            icon={MapPin}
            accent="violet"
            href="/admin/tasks?tab=site-visit"
          />
        </div>
      </section>

      {/* Section 3: Today's Activities Report + Lead Stage Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Today&apos;s Activities Report
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activityTeam} · {activityAgent}
              </p>
            </div>
            <Link
              href="/admin/reports/call-analysis"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              Open Full Report
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
            {activityStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.label}
                  href={stat.href}
                  className="group p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-blue-300 hover:shadow-sm transition-all flex items-center gap-3"
                >
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${stat.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-slate-900 leading-none">
                      {stat.value}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 mt-1 truncate">
                      {stat.label}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              Lead Stage Distribution
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hover segments to inspect pipeline
            </p>
          </div>
          <div className="py-4">
            <DonutChart
              data={stageChartData}
              centerLabel="Active Leads"
              centerValue={totalLeads}
            />
          </div>
        </Card>
      </div>

      {/* Section 4: Target vs Achievement + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8 p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Target vs Achievement
                </h2>
                <p className="text-xs text-slate-500">
                  Monthly revenue, bookings & site visits progress
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Select
                value={targetAgent}
                onChange={(e) => setTargetAgent(e.target.value)}
                options={[
                  "All Agents",
                  "Aarav Mehta",
                  "Priya Nair",
                  "Vikram Deshmukh",
                  "Siddharth Joshi",
                ]}
                className="w-40"
              />
              <Select
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                options={[
                  { value: "2026-12", label: "December 2026" },
                  { value: "2026-11", label: "November 2026" },
                  { value: "2027-01", label: "January 2027 (No Target)" },
                ]}
                className="w-48"
              />
            </div>
          </div>

          {!currentTarget ? (
            <EmptyState
              icon={Target}
              title="No targets configured for this period"
              description={`No monthly targets have been assigned for ${targetAgent} in ${targetMonth}. Switch back to December 2026 to view live demo progress.`}
              action={
                <Button
                  variant="soft"
                  size="sm"
                  onClick={() => setTargetMonth("2026-12")}
                >
                  View December 2026
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      Target Value
                    </p>
                    <p className="text-lg font-bold text-slate-900 mt-1">
                      {formatINR(currentTarget.target)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 p-3.5">
                    <p className="text-[11px] font-medium text-blue-700">
                      Achieved Value
                    </p>
                    <p className="text-lg font-bold text-blue-700 mt-1">
                      {formatINR(currentTarget.achieved)}
                    </p>
                  </div>
                </div>

                <ProgressBar
                  label={`Revenue Achievement (${targetPct}%)`}
                  value={currentTarget.achieved}
                  max={currentTarget.target}
                  valueLabel={`${formatINR(currentTarget.achieved)} / ${formatINR(
                    currentTarget.target
                  )}`}
                  color={targetPct >= 90 ? "bg-emerald-500" : "bg-blue-600"}
                />
                <ProgressBar
                  label="Bookings Closed"
                  value={currentTarget.bookingsAchieved}
                  max={currentTarget.bookingsTarget}
                  valueLabel={`${currentTarget.bookingsAchieved} / ${currentTarget.bookingsTarget}`}
                  color="bg-indigo-600"
                />
                <ProgressBar
                  label="Site Visits Completed"
                  value={currentTarget.visitsAchieved}
                  max={currentTarget.visitsTarget}
                  valueLabel={`${currentTarget.visitsAchieved} / ${currentTarget.visitsTarget}`}
                  color="bg-violet-600"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  6-Month Target vs Achieved (₹ Lakhs × 10)
                </p>
                <BarChart
                  data={monthlyBarData}
                  height={190}
                  barColor="#cbd5e1"
                  secondaryColor="#2563eb"
                  showSecondary
                  primaryLabel="Target"
                  secondaryLabel="Achieved"
                />
              </div>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Recent Activity</h2>
            <Link
              href="/admin/tasks"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              See all
            </Link>
          </div>
          <div className="space-y-3">
            {recentFeed.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-start gap-3 p-2.5 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 leading-snug">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {item.meta}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
