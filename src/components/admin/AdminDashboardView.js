"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TEAMS, TODAY_ISO, TARGETS_DATA } from "@/data/mockData";
import { formatINR, downloadCSV } from "@/utils/formatters";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Select } from "@/components/ui/FormFields";
import { DonutChart, ProgressBar, BarChart } from "@/components/ui/Charts";
import EmptyState from "@/components/ui/EmptyState";
import {
  Users,
  MapPin,
  PhoneCall,
  Download,
  Plus,
  Target,
  ArrowRight,
  Clock,
  SlidersHorizontal,
  UserCircle2,
  Filter,
  MoreHorizontal,
  AlertTriangle,
} from "lucide-react";

export default function AdminDashboardView() {
  const router = useRouter();
  const { toast } = useToast();
  const { leads, tasks, siteVisits, agents } = useDemoData();

  const [activityTeam, setActivityTeam] = useState("All Teams");
  const [activityAgent, setActivityAgent] = useState("All Agents");
  const [stageFilter, setStageFilter] = useState("All Stages");
  const [targetAgent, setTargetAgent] = useState("All Agents");
  const [targetMonth, setTargetMonth] = useState("2026-12");

  // Filtered lists
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (activityTeam !== "All Teams" && l.team !== activityTeam) return false;
      if (activityAgent !== "All Agents" && l.assignedTo !== activityAgent) return false;
      if (stageFilter !== "All Stages" && l.stage !== stageFilter) return false;
      return true;
    });
  }, [leads, activityTeam, activityAgent, stageFilter]);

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

  // All Leads Summary
  const totalLeads = filteredLeads.length;
  const freshLeads = filteredLeads.filter((l) => l.leadType === "Fresh").length;
  const returningLeads = filteredLeads.filter((l) => l.leadType === "Returning").length;
  const untouchedLeads = filteredLeads.filter((l) => l.untouched).length;
  const unassignedLeads = filteredLeads.filter(
    (l) => !l.assignedTo || l.assignedTo === "Unassigned"
  ).length;

  // Today's Leads
  const todayLeads = filteredLeads.filter((l) => l.createdDate === TODAY_ISO);
  const todayFresh = todayLeads.filter((l) => l.leadType === "Fresh").length;
  const todayReturning = todayLeads.filter((l) => l.leadType === "Returning").length;
  const todayTasks = filteredTasks.filter((t) => t.scheduleDate === TODAY_ISO).length;
  const todayVisits = filteredVisits.filter((v) => v.scheduleDate === TODAY_ISO).length;

  // Actionable KPI counts
  const noFollowupLeads = filteredLeads.filter(
    (l) => !l.lastFollowUp || l.lastFollowUp === "—" || l.untouched
  ).length;
  const overdueTaskCount = filteredTasks.filter((t) => t.status === "Overdue").length;

  // Activity Report Grid (4 x 2)
  const scaleFactor =
    activityAgent !== "All Agents" ? 0.3 : activityTeam !== "All Teams" ? 0.55 : 1;
  const activityStats = [
    {
      label: "Tasks",
      value: todayTasks,
      href: "/admin/tasks?tab=tasks",
    },
    {
      label: "Total Offline Calls",
      value: Math.round(48 * scaleFactor),
      href: "/admin/reports/offline-calls",
    },
    {
      label: "Total IVR Calls",
      value: Math.round(36 * scaleFactor),
      href: "/admin/reports/virtual-calls",
    },
    {
      label: "Meetings",
      value: Math.max(
        filteredTasks.filter((t) => t.category === "Meeting").length,
        Math.round(3 * scaleFactor)
      ),
      href: "/admin/tasks?tab=tasks&category=Meeting",
    },
    {
      label: "Calls To Lead",
      value: Math.round(54 * scaleFactor),
      href: "/admin/reports/call-analysis",
    },
    {
      label: "Calls To Contact",
      value: Math.round(18 * scaleFactor),
      href: "/admin/reports/communication-logs",
    },
    {
      label: "Site Visit Scheduled",
      value: filteredVisits.filter((v) => v.siteVisitStatus === "Scheduled").length,
      href: "/admin/tasks?tab=site-visit",
    },
    {
      label: "Site Visit Completed",
      value: filteredVisits.filter((v) => v.siteVisitStatus === "Completed").length,
      href: "/admin/tasks?tab=site-visit",
    },
  ];

  // Lead Stage Donut Data — Royal Blue tonal palette
  const stageChartData = useMemo(() => {
    const map = [
      { label: "Fresh", color: "#1D4ED8" },
      { label: "Contacted", color: "#2563EB" },
      { label: "Qualified", color: "#3B82F6" },
      { label: "Site Visit Scheduled", color: "#60A5FA" },
      { label: "Negotiation", color: "#93C5FD" },
      { label: "Booked", color: "#BFDBFE" },
    ];
    return map
      .map((s) => ({
        ...s,
        value: filteredLeads.filter((l) => l.stage === s.label).length,
      }))
      .filter((s) => s.value > 0);
  }, [filteredLeads]);

  const topStage = useMemo(() => {
    if (!stageChartData.length || totalLeads === 0) {
      return { label: "Active Leads", pct: 0 };
    }
    const max = stageChartData.reduce((a, b) => (b.value > a.value ? b : a), stageChartData[0]);
    return {
      label: max.label,
      pct: Math.round((max.value / totalLeads) * 100),
    };
  }, [stageChartData, totalLeads]);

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

  const recentFeed = useMemo(
    () => [
      {
        id: "r1",
        title: "Aditi R. called lead Rahul Mehta",
        meta: "2 min ago · 4 min 12 sec",
        icon: PhoneCall,
        color: "bg-blue-50 text-[#2563EB]",
        href: "/admin/reports/offline-calls",
      },
      {
        id: "r2",
        title: "Vikram S. scheduled site visit",
        meta: "18 min ago · Crest Residency",
        icon: MapPin,
        color: "bg-emerald-50 text-emerald-600",
        href: "/admin/tasks?tab=site-visit",
      },
      {
        id: "r3",
        title: "New lead from Google Ads: Kunal Shah",
        meta: "34 min ago · Emerald Heights",
        icon: Users,
        color: "bg-sky-50 text-sky-600",
        href: "/admin/crm/leads/LD-5005",
      },
      {
        id: "r4",
        title: "Task overdue for Manish Tiwari",
        meta: "1 hour ago · Follow-up due",
        icon: AlertTriangle,
        color: "bg-amber-50 text-amber-600",
        href: "/admin/tasks",
      },
    ],
    []
  );

  const hasActiveFilters =
    activityTeam !== "All Teams" ||
    activityAgent !== "All Agents" ||
    stageFilter !== "All Stages";

  const handleExportSummary = () => {
    downloadCSV("realtycrm-dashboard-summary.csv", [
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

  const summaryRows = [
    { label: "Total", value: totalLeads, dot: "bg-[#2563EB]", href: "/admin/crm/leads" },
    { label: "Fresh", value: freshLeads, dot: "bg-emerald-500", href: "/admin/crm/leads?type=Fresh" },
    { label: "Returning", value: returningLeads, dot: "bg-amber-500", href: "/admin/crm/leads?type=Returning" },
    { label: "Untouched", value: untouchedLeads, dot: "bg-rose-500", href: "/admin/crm/leads?filter=untouched" },
    { label: "Unassigned", value: unassignedLeads, dot: "bg-slate-300", href: "/admin/crm/leads?filter=unassigned" },
  ];

  const todayRows = [
    { label: "Leads", value: todayLeads.length, href: "/admin/crm/leads?date=today" },
    { label: "Fresh", value: todayFresh, href: "/admin/crm/leads?type=Fresh&date=today" },
    { label: "Returning", value: todayReturning, href: "/admin/crm/leads?type=Returning&date=today" },
    { label: "Tasks", value: todayTasks, href: "/admin/tasks?tab=tasks" },
    { label: "Site Visits", value: todayVisits, href: "/admin/tasks?tab=site-visit" },
  ];

  const actionableItems = [
    {
      label: "Untouched Leads",
      value: untouchedLeads,
      pill: "bg-rose-50 text-rose-600",
      href: "/admin/crm/leads?filter=untouched",
    },
    {
      label: "No Followups Leads",
      value: noFollowupLeads,
      pill: "bg-amber-50 text-amber-600",
      href: "/admin/crm/leads?filter=untouched",
    },
    {
      label: "Overdue Task Leads",
      value: overdueTaskCount,
      pill: "bg-rose-50 text-rose-600",
      href: "/admin/tasks?tab=tasks",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <Select
              value={activityTeam}
              onChange={(e) => setActivityTeam(e.target.value)}
              options={[
                { value: "All Teams", label: "Team" },
                ...TEAMS.map((t) => ({ value: t, label: t })),
              ]}
              className="pl-8 pr-7 py-2 w-auto min-w-[120px] shadow-xs"
            />
          </div>

          <div className="relative flex items-center">
            <UserCircle2 className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <Select
              value={activityAgent}
              onChange={(e) => setActivityAgent(e.target.value)}
              options={[
                { value: "All Agents", label: "Sales Agent" },
                ...agents.map((a) => ({ value: a.name, label: a.name })),
              ]}
              className="pl-8 pr-7 py-2 w-auto min-w-[140px] shadow-xs"
            />
          </div>

          <div className="relative flex items-center">
            <Filter className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <Select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              options={[
                { value: "All Stages", label: "Filter" },
                "Fresh",
                "Contacted",
                "Qualified",
                "Site Visit Scheduled",
                "Negotiation",
                "Booked",
              ]}
              className="pl-8 pr-7 py-2 w-auto min-w-[116px] shadow-xs"
            />
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActivityTeam("All Teams");
                setActivityAgent("All Agents");
                setStageFilter("All Stages");
              }}
            >
              Reset
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button variant="secondary" size="md" onClick={handleExportSummary}>
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Export</span>
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => router.push("/admin/crm/leads?action=new")}
          >
            <Plus className="h-4 w-4" />
            <span>Add Lead</span>
          </Button>
        </div>
      </div>

      {/* Row 1: All Leads Summary + Today's Leads + Today's Activities Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* All Leads Summary */}
        <Card className="lg:col-span-3 p-5 flex flex-col">
          <h2 className="text-[13.5px] font-bold text-slate-900 mb-4">
            All Leads Summary
          </h2>
          <div className="space-y-3.5 flex-1">
            {summaryRows.map((row) => (
              <Link
                key={row.label}
                href={row.href}
                className="flex items-center justify-between text-[13px] group hover:translate-x-0.5 transition-transform"
              >
                <span className="flex items-center gap-2.5 text-slate-600 group-hover:text-slate-900">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${row.dot}`} />
                  <span>{row.label}</span>
                </span>
                <span className="font-bold text-slate-900 tabular-nums text-[14px]">
                  {row.value}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        {/* Today's Leads */}
        <Card className="lg:col-span-2 p-5 flex flex-col">
          <h2 className="text-[13.5px] font-bold text-slate-900 mb-4">
            Today&apos;s Leads
          </h2>
          <div className="space-y-3.5 flex-1">
            {todayRows.map((row) => (
              <Link
                key={row.label}
                href={row.href}
                className="flex items-center justify-between text-[13px] group hover:translate-x-0.5 transition-transform"
              >
                <span className="text-slate-600 group-hover:text-slate-900">
                  {row.label}
                </span>
                <span className="font-bold text-slate-900 tabular-nums text-[14px]">
                  {row.value}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        {/* Today's Activities Report */}
        <Card className="lg:col-span-7 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[13.5px] font-bold text-slate-900">
                Today&apos;s Activities Report
              </h2>
            </div>
            <Link
              href="/admin/reports/call-analysis"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
            >
              <span>View Report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 gap-x-4 flex-1 content-start">
            {activityStats.map((stat) => (
              <Link
                key={stat.label}
                href={stat.href}
                className="group rounded-lg p-1.5 -m-1.5 hover:bg-slate-50 transition-colors"
              >
                <p className="text-[11.5px] font-medium text-slate-500 group-hover:text-slate-700 truncate">
                  {stat.label}
                </p>
                <p className="text-lg font-bold text-slate-900 tabular-nums mt-1 leading-none">
                  {stat.value}
                </p>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 2: Lead Stage Analysis + Actionable KPIs + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Lead Stage Analysis */}
        <Card className="lg:col-span-4 p-5 flex flex-col">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h2 className="text-[13.5px] font-bold text-slate-900">
                Lead Stage Analysis
              </h2>
              <p className="text-[11.5px] text-slate-500 mt-0.5">
                Active Leads ({totalLeads})
              </p>
            </div>
            <Link
              href="/admin/crm/leads"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="View leads"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <DonutChart
              data={stageChartData}
              centerLabel={topStage.label}
              centerValue={`${topStage.pct}%`}
              size={168}
            />
          </div>
        </Card>

        {/* Actionable KPIs */}
        <Card className="lg:col-span-4 p-5 flex flex-col">
          <h2 className="text-[13.5px] font-bold text-slate-900 mb-4">
            Actionable KPIs
          </h2>
          <div className="space-y-3">
            {actionableItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF2] hover:border-blue-200 hover:bg-white transition-all group"
              >
                <span className="text-[13px] font-medium text-slate-700 group-hover:text-slate-900">
                  {item.label}
                </span>
                <span
                  className={`min-w-[28px] h-6 px-2 rounded-md text-xs font-bold tabular-nums flex items-center justify-center ${item.pill}`}
                >
                  {item.value}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-4 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[13.5px] font-bold text-slate-900">
              Recent Activity
            </h2>
            <Link
              href="/admin/tasks"
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
            >
              See all
            </Link>
          </div>
          <div className="space-y-3.5">
            {recentFeed.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-start gap-3 p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${item.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[12.5px] font-semibold text-slate-900 leading-snug truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                      <Clock className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate">{item.meta}</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Row 3: Target vs Achievement */}
      <Card className="p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-[13.5px] font-bold text-slate-900">
                Target vs Achievement
              </h2>
              <p className="text-[11.5px] text-slate-500">
                Monthly revenue, bookings &amp; site visits progress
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
            description={`No monthly targets have been assigned for ${targetAgent} in ${targetMonth}. Switch back to December 2026 to view live progress.`}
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
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E5EAF2] p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">
                    Target Value
                  </p>
                  <p className="text-lg font-bold text-slate-900 tabular-nums mt-1">
                    {formatINR(currentTarget.target)}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 p-3.5">
                  <p className="text-[11px] font-medium text-[#1D4ED8]">
                    Achieved Value
                  </p>
                  <p className="text-lg font-bold text-[#1D4ED8] tabular-nums mt-1">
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
                color={targetPct >= 90 ? "bg-emerald-500" : "bg-[#2563EB]"}
              />
              <ProgressBar
                label="Bookings Closed"
                value={currentTarget.bookingsAchieved}
                max={currentTarget.bookingsTarget}
                valueLabel={`${currentTarget.bookingsAchieved} / ${currentTarget.bookingsTarget}`}
                color="bg-[#3B82F6]"
              />
              <ProgressBar
                label="Site Visits Completed"
                value={currentTarget.visitsAchieved}
                max={currentTarget.visitsTarget}
                valueLabel={`${currentTarget.visitsAchieved} / ${currentTarget.visitsTarget}`}
                color="bg-[#60A5FA]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                6-Month Target vs Achieved (₹ Lakhs × 10)
              </p>
              <BarChart
                data={monthlyBarData}
                height={190}
                barColor="#CBD5E1"
                secondaryColor="#2563EB"
                showSecondary
                primaryLabel="Target"
                secondaryLabel="Achieved"
              />
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
