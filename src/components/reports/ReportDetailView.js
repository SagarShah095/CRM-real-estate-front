"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { REPORT_DEFINITIONS, TEAMS, LEAD_SOURCES } from "@/data/mockData";
import { downloadCSV, formatINR } from "@/utils/formatters";
import { PageHeader, Card, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import FilterPanel from "@/components/ui/FilterPanel";
import DataTable from "@/components/ui/DataTable";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { BarChart, DonutChart, AreaLineChart } from "@/components/ui/Charts";
import EmptyState from "@/components/ui/EmptyState";
import {
  ArrowLeft,
  Download,
  BarChart3,
  Users,
  PhoneCall,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";

const EMPTY_FILTERS = {
  fromDate: "2026-12-01",
  toDate: "2026-12-23",
  team: "",
  agent: "",
  project: "",
};

function buildReportPayload(slug, ctx, filters) {
  const { leads, siteVisits, channelPartners, agents, projects } = ctx;
  const fFactor = filters.team || filters.agent || filters.project ? 0.65 : 1;
  const scale = (n) => Math.max(1, Math.round(n * fFactor));

  switch (slug) {
    case "agent-analysis": {
      const rows = agents.map((a, idx) => ({
        id: a.id,
        agent: a.name,
        team: a.team,
        leads: scale(28 - idx * 2),
        calls: scale(64 - idx * 4),
        visits: scale(12 - idx),
        bookings: Math.max(1, scale(4 - (idx % 3))),
        conversion: `${(6.4 + (idx % 4) * 0.8).toFixed(1)}%`,
      }));
      return {
        kpis: [
          { label: "Active Agents", value: agents.length, icon: Users, accent: "blue" },
          { label: "Avg Calls / Agent", value: scale(48), icon: PhoneCall, accent: "sky" },
          { label: "Avg Visits / Agent", value: scale(9), icon: TrendingUp, accent: "violet" },
          { label: "Best Conversion", value: "8.8%", icon: CheckCircle2, accent: "emerald" },
        ],
        chartType: "bar",
        chartTitle: "Leads vs Visits by Agent",
        chartData: rows.slice(0, 6).map((r) => ({ label: r.agent.split(" ")[0], value: r.leads, secondary: r.visits })),
        columns: [
          { key: "agent", label: "Sales Agent", sortable: true },
          { key: "team", label: "Team" },
          { key: "leads", label: "Leads", sortable: true },
          { key: "calls", label: "Calls", sortable: true },
          { key: "visits", label: "Site Visits", sortable: true },
          { key: "bookings", label: "Bookings", sortable: true },
          { key: "conversion", label: "Conversion" },
        ],
        rows,
      };
    }

    case "stage-vs-source": {
      const rows = LEAD_SOURCES.map((src, i) => ({
        id: `ss-${i}`,
        source: src,
        fresh: scale(18 + (i * 3) % 12),
        contacted: scale(14 + (i * 2) % 9),
        qualified: scale(9 + i % 6),
        visitDone: scale(5 + i % 4),
        booked: Math.max(1, scale(2 + (i % 3))),
      }));
      return {
        kpis: [
          { label: "Active Sources", value: LEAD_SOURCES.length, icon: BarChart3, accent: "blue" },
          { label: "Top Channel", value: "Meta Ads", icon: TrendingUp, accent: "indigo" },
          { label: "Qualified Total", value: rows.reduce((s, r) => s + r.qualified, 0), icon: Users, accent: "violet" },
          { label: "Booked Total", value: rows.reduce((s, r) => s + r.booked, 0), icon: CheckCircle2, accent: "emerald" },
        ],
        chartType: "bar",
        chartTitle: "Qualified vs Booked by Source",
        chartData: rows.slice(0, 6).map((r) => ({ label: r.source.split(" ")[0], value: r.qualified, secondary: r.booked })),
        columns: [
          { key: "source", label: "Lead Source", sortable: true },
          { key: "fresh", label: "Fresh", sortable: true },
          { key: "contacted", label: "Contacted", sortable: true },
          { key: "qualified", label: "Qualified", sortable: true },
          { key: "visitDone", label: "Visit Done", sortable: true },
          { key: "booked", label: "Booked", sortable: true },
        ],
        rows,
      };
    }

    case "cp-activity": {
      const rows = channelPartners.map((cp) => ({
        id: cp.id,
        company: cp.name,
        owner: cp.owner,
        category: cp.category,
        leads: scale(cp.leadsSubmitted),
        visits: scale(cp.visitsCompleted),
        bookings: scale(cp.bookingsDone),
        status: cp.status,
      }));
      return {
        kpis: [
          { label: "CP Companies", value: channelPartners.length, icon: Users, accent: "blue" },
          { label: "CP Leads", value: rows.reduce((s, r) => s + r.leads, 0), icon: TrendingUp, accent: "sky" },
          { label: "CP Site Visits", value: rows.reduce((s, r) => s + r.visits, 0), icon: BarChart3, accent: "violet" },
          { label: "CP Bookings", value: rows.reduce((s, r) => s + r.bookings, 0), icon: CheckCircle2, accent: "emerald" },
        ],
        chartType: "bar",
        chartTitle: "Leads vs Visits by Channel Partner",
        chartData: rows.slice(0, 6).map((r) => ({ label: r.company.split(" ")[0], value: r.leads, secondary: r.visits })),
        columns: [
          { key: "company", label: "Company", sortable: true },
          { key: "owner", label: "Owner" },
          { key: "category", label: "Tier", render: (r) => <StatusBadge label={r.category} /> },
          { key: "leads", label: "Leads", sortable: true },
          { key: "visits", label: "Visits", sortable: true },
          { key: "bookings", label: "Bookings", sortable: true },
          { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
        ],
        rows,
      };
    }

    case "call-analysis":
    case "offline-calls":
    case "virtual-calls": {
      const callType =
        slug === "offline-calls" ? "SIM / Offline" : slug === "virtual-calls" ? "Cloud IVR" : "All Calls";
      const rows = agents.map((a, idx) => ({
        id: `call-${idx}`,
        agent: a.name,
        team: a.team,
        type: callType,
        total: scale(46 - idx * 3),
        connected: scale(35 - idx * 2),
        missed: scale(11 - (idx % 4)),
        avgDuration: `${2 + (idx % 3)}m ${12 + idx * 5}s`,
      }));
      return {
        kpis: [
          { label: "Total Calls", value: rows.reduce((s, r) => s + r.total, 0), icon: PhoneCall, accent: "blue" },
          { label: "Connected", value: rows.reduce((s, r) => s + r.connected, 0), icon: CheckCircle2, accent: "emerald" },
          { label: "Missed / Unanswered", value: rows.reduce((s, r) => s + r.missed, 0), icon: BarChart3, accent: "amber" },
          { label: "Avg Talk Time", value: "3m 18s", icon: TrendingUp, accent: "indigo" },
        ],
        chartType: "bar",
        chartTitle: `${callType} — Connected vs Missed`,
        chartData: rows.slice(0, 6).map((r) => ({ label: r.agent.split(" ")[0], value: r.connected, secondary: r.missed })),
        columns: [
          { key: "agent", label: "Agent", sortable: true },
          { key: "team", label: "Team" },
          { key: "type", label: "Call Type" },
          { key: "total", label: "Total", sortable: true },
          { key: "connected", label: "Connected", sortable: true },
          { key: "missed", label: "Missed", sortable: true },
          { key: "avgDuration", label: "Avg Duration" },
        ],
        rows,
      };
    }

    case "target-achievement": {
      const rows = agents.slice(0, 5).map((a, i) => {
        const target = (6 - i * 0.5) * 10000000;
        const achieved = target * (0.72 + (i % 3) * 0.11);
        return {
          id: a.id,
          agent: a.name,
          team: a.team,
          period: "Dec 2026",
          target: formatINR(target),
          achieved: formatINR(achieved),
          pct: `${Math.round((achieved / target) * 100)}%`,
          status: achieved / target >= 0.85 ? "On Track" : "Needs Focus",
        };
      });
      return {
        kpis: [
          { label: "Monthly Target", value: "₹28.0 Cr", icon: TrendingUp, accent: "blue" },
          { label: "Achieved", value: "₹21.5 Cr", icon: CheckCircle2, accent: "emerald" },
          { label: "Achievement %", value: "76.6%", icon: BarChart3, accent: "indigo" },
          { label: "Agents On Track", value: 3, icon: Users, accent: "sky" },
        ],
        chartType: "line",
        chartTitle: "Revenue Achievement Trend (₹ Cr)",
        chartData: [
          { label: "Jul", value: 16.2 },
          { label: "Aug", value: 19.4 },
          { label: "Sep", value: 21.8 },
          { label: "Oct", value: 23.0 },
          { label: "Nov", value: 23.8 },
          { label: "Dec", value: 21.5 },
        ],
        columns: [
          { key: "agent", label: "Sales Agent", sortable: true },
          { key: "team", label: "Team" },
          { key: "period", label: "Period" },
          { key: "target", label: "Target" },
          { key: "achieved", label: "Achieved" },
          { key: "pct", label: "% Achieved" },
          { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} tone={r.status === "On Track" ? "emerald" : "amber"} /> },
        ],
        rows,
      };
    }

    case "visit-analysis": {
      const rows = siteVisits.map((v) => ({
        id: v.id,
        lead: v.leadName,
        project: v.project,
        agent: v.assignedTo,
        type: v.siteVisitType,
        frequency: v.visitFrequency,
        cpPresent: v.cpPresent,
        status: v.siteVisitStatus,
      }));
      return {
        kpis: [
          { label: "Total Visits", value: rows.length, icon: BarChart3, accent: "blue" },
          { label: "Completed", value: rows.filter((r) => r.status === "Completed").length, icon: CheckCircle2, accent: "emerald" },
          { label: "Scheduled", value: rows.filter((r) => r.status === "Scheduled").length, icon: TrendingUp, accent: "violet" },
          { label: "CP-Assisted", value: rows.filter((r) => r.cpPresent === "Yes").length, icon: Users, accent: "indigo" },
        ],
        chartType: "bar",
        chartTitle: "Visits by Project",
        chartData: projects.map((p) => ({
          label: p.name.split(" ")[0],
          value: siteVisits.filter((v) => v.project === p.name).length || 1,
        })),
        columns: [
          { key: "lead", label: "Lead" },
          { key: "project", label: "Project" },
          { key: "agent", label: "Agent" },
          { key: "type", label: "Visit Type" },
          { key: "frequency", label: "Frequency" },
          { key: "cpPresent", label: "CP Present", render: (r) => <StatusBadge label={r.cpPresent} /> },
          { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
        ],
        rows,
      };
    }

    case "attendance": {
      const rows = agents.map((a, i) => ({
        id: a.id,
        agent: a.name,
        team: a.team,
        checkIn: i % 5 === 0 ? "09:42 AM" : "09:15 AM",
        checkOut: i % 4 === 0 ? "06:30 PM" : "06:10 PM",
        hours: `${8 + (i % 2)}h ${15 + (i * 7) % 40}m`,
        status: a.status === "Inactive" ? "On Leave" : "Present",
      }));
      return {
        kpis: [
          { label: "Present Today", value: rows.filter((r) => r.status === "Present").length, icon: CheckCircle2, accent: "emerald" },
          { label: "On Leave", value: rows.filter((r) => r.status === "On Leave").length, icon: Users, accent: "amber" },
          { label: "Avg Work Hours", value: "8h 42m", icon: TrendingUp, accent: "blue" },
          { label: "Late Check-ins", value: 2, icon: BarChart3, accent: "rose" },
        ],
        chartType: "line",
        chartTitle: "Weekly Attendance Rate (%)",
        chartData: [
          { label: "Mon", value: 94 },
          { label: "Tue", value: 92 },
          { label: "Wed", value: 96 },
          { label: "Thu", value: 89 },
          { label: "Fri", value: 91 },
          { label: "Sat", value: 85 },
        ],
        columns: [
          { key: "agent", label: "Employee", sortable: true },
          { key: "team", label: "Team" },
          { key: "checkIn", label: "Check In" },
          { key: "checkOut", label: "Check Out" },
          { key: "hours", label: "Total Hours" },
          { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} tone={r.status === "Present" ? "emerald" : "amber"} dot /> },
        ],
        rows,
      };
    }

    case "tracking": {
      const rows = agents.slice(0, 6).map((a, i) => ({
        id: `trk-${i}`,
        agent: a.name,
        lastLocation: ["Baner Sales Gallery", "Thane West Hub", "BKC Experience Centre", "Whitefield Site", "SG Highway Desk", "Andheri CP Office"][i],
        checkIns: scale(4 + (i % 3)),
        distance: `${(14.2 + i * 4.5).toFixed(1)} km`,
        lastPing: `${4 + i * 6} min ago`,
        status: i % 3 === 0 ? "In Field" : "At Office",
      }));
      return {
        kpis: [
          { label: "Tracked Field Staff", value: rows.length, icon: Users, accent: "blue" },
          { label: "Site Check-Ins", value: rows.reduce((s, r) => s + r.checkIns, 0), icon: CheckCircle2, accent: "emerald" },
          { label: "Total Distance", value: "148 km", icon: TrendingUp, accent: "violet" },
          { label: "Active Pings", value: "Live Demo", icon: BarChart3, accent: "sky" },
        ],
        chartType: "bar",
        chartTitle: "Field Check-Ins by Agent",
        chartData: rows.map((r) => ({ label: r.agent.split(" ")[0], value: r.checkIns })),
        columns: [
          { key: "agent", label: "Agent" },
          { key: "lastLocation", label: "Last Location" },
          { key: "checkIns", label: "Check-ins", sortable: true },
          { key: "distance", label: "Distance" },
          { key: "lastPing", label: "Last Updated" },
          { key: "status", label: "Mode", render: (r) => <StatusBadge label={r.status} tone="sky" /> },
        ],
        rows,
      };
    }

    case "communication-logs": {
      const rows = leads.slice(0, 10).map((l, i) => ({
        id: `com-${i}`,
        lead: l.name,
        channel: ["WhatsApp", "Email", "SMS", "IVR Call"][i % 4],
        agent: l.assignedTo,
        direction: i % 3 === 0 ? "Inbound" : "Outbound",
        timestamp: `2026-12-23 ${9 + i}:15`,
        status: i % 7 === 0 ? "Failed" : "Delivered",
      }));
      return {
        kpis: [
          { label: "Messages Sent", value: scale(412), icon: PhoneCall, accent: "blue" },
          { label: "WhatsApp", value: scale(186), icon: CheckCircle2, accent: "emerald" },
          { label: "Emails", value: scale(140), icon: BarChart3, accent: "indigo" },
          { label: "Delivery Rate", value: "96.4%", icon: TrendingUp, accent: "sky" },
        ],
        chartType: "donut",
        chartTitle: "Communication Channel Mix",
        chartData: [
          { label: "WhatsApp", value: 186, color: "#10b981" },
          { label: "Email", value: 140, color: "#2563eb" },
          { label: "SMS", value: 54, color: "#6366f1" },
          { label: "IVR Call", value: 32, color: "#f59e0b" },
        ],
        columns: [
          { key: "lead", label: "Recipient" },
          { key: "channel", label: "Channel", render: (r) => <StatusBadge label={r.channel} tone="indigo" /> },
          { key: "direction", label: "Direction" },
          { key: "agent", label: "Agent" },
          { key: "timestamp", label: "Timestamp" },
          { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} tone={r.status === "Delivered" ? "emerald" : "rose"} dot /> },
        ],
        rows,
      };
    }

    case "bulk-operations": {
      const rows = [
        { id: "BO-101", date: "2026-12-23", operation: "CSV Lead Import", records: 142, user: "Aarav Mehta", status: "Completed" },
        { id: "BO-102", date: "2026-12-21", operation: "Bulk Agent Reassignment", records: 54, user: "Neha Kulkarni", status: "Completed" },
        { id: "BO-103", date: "2026-12-19", operation: "Stage Update Export", records: 320, user: "Rohan Kapoor", status: "Completed" },
        { id: "BO-104", date: "2026-12-16", operation: "99acres Sync Retry", records: 18, user: "System", status: "Pending" },
      ];
      return {
        kpis: [
          { label: "Total Jobs", value: rows.length, icon: BarChart3, accent: "blue" },
          { label: "Records Processed", value: 534, icon: Users, accent: "emerald" },
          { label: "Completed", value: 3, icon: CheckCircle2, accent: "indigo" },
          { label: "Pending", value: 1, icon: TrendingUp, accent: "amber" },
        ],
        chartType: "bar",
        chartTitle: "Records per Bulk Job",
        chartData: rows.map((r) => ({ label: r.id, value: r.records })),
        columns: [
          { key: "id", label: "Job ID" },
          { key: "date", label: "Date" },
          { key: "operation", label: "Operation" },
          { key: "records", label: "Records", sortable: true },
          { key: "user", label: "Triggered By" },
          { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
        ],
        rows,
      };
    }

    default: {
      // advance-analysis, lead-stage-history, qualified-stage
      const rows = leads.map((l) => ({
        id: l.id,
        lead: l.name,
        project: l.project,
        source: l.source,
        stage: l.stage,
        agent: l.assignedTo,
        created: l.createdDate,
        ageingDays: Math.max(1, 24 - Number(l.createdDate.slice(-2))),
      }));
      return {
        kpis: [
          { label: "Total Records", value: rows.length, icon: Users, accent: "blue" },
          { label: "Qualified+", value: rows.filter((r) => ["Qualified", "Site Visit Scheduled", "Site Visit Done", "Negotiation", "Booked"].includes(r.stage)).length, icon: TrendingUp, accent: "indigo" },
          { label: "Avg Ageing", value: "6.4 days", icon: BarChart3, accent: "amber" },
          { label: "Booked", value: rows.filter((r) => r.stage === "Booked").length, icon: CheckCircle2, accent: "emerald" },
        ],
        chartType: "donut",
        chartTitle: "Stage Breakdown",
        chartData: [
          { label: "Fresh", value: rows.filter((r) => r.stage === "Fresh").length || 1, color: "#2563eb" },
          { label: "Qualified", value: rows.filter((r) => r.stage === "Qualified").length || 1, color: "#6366f1" },
          { label: "Visit Stage", value: rows.filter((r) => r.stage.includes("Visit")).length || 1, color: "#8b5cf6" },
          { label: "Negotiation", value: rows.filter((r) => r.stage === "Negotiation").length || 1, color: "#f59e0b" },
          { label: "Booked", value: rows.filter((r) => r.stage === "Booked").length || 1, color: "#10b981" },
        ],
        columns: [
          { key: "id", label: "Lead ID" },
          { key: "lead", label: "Lead Name", sortable: true },
          { key: "project", label: "Project" },
          { key: "source", label: "Source" },
          { key: "stage", label: "Stage", render: (r) => <StatusBadge label={r.stage} dot /> },
          { key: "agent", label: "Agent" },
          { key: "ageingDays", label: "Ageing (Days)", sortable: true },
        ],
        rows,
      };
    }
  }
}

export default function ReportDetailView({ slug }) {
  const { toast } = useToast();
  const demoCtx = useDemoData();
  const definition = REPORT_DEFINITIONS.find((r) => r.slug === slug);

  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);

  const payload = useMemo(
    () => (definition ? buildReportPayload(slug, demoCtx, filters) : null),
    [slug, definition, demoCtx, filters]
  );

  if (!definition || !payload) {
    return (
      <Card className="p-8">
        <EmptyState
          title="Report not found"
          description="Select a report from the CRM Software Reports Hub."
          action={
            <Link href="/admin/reports">
              <Button variant="primary">Open Reports Hub</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const handleApply = () => {
    setLoading(true);
    setFilters(draftFilters);
    setTimeout(() => setLoading(false), 300);
  };

  const handleClear = () => {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={definition.title}
        subtitle={definition.description}
        badge={definition.group}
        actions={
          <>
            <Link href="/admin/reports">
              <Button variant="secondary" size="md">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Reports</span>
              </Button>
            </Link>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                downloadCSV(`CRM Software-${slug}.csv`, payload.rows);
                toast.success(`${definition.title} exported as CSV.`);
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </Button>
          </>
        }
      />

      {/* Standard Report Filters */}
      <FilterPanel
        title="Report Filters"
        defaultExpanded
        collapsible={false}
        onSearch={handleApply}
        onClear={handleClear}
      >
        <FormField label="From Date">
          <Input
            type="date"
            value={draftFilters.fromDate}
            onChange={(e) => setDraftFilters((p) => ({ ...p, fromDate: e.target.value }))}
          />
        </FormField>
        <FormField label="To Date">
          <Input
            type="date"
            value={draftFilters.toDate}
            onChange={(e) => setDraftFilters((p) => ({ ...p, toDate: e.target.value }))}
          />
        </FormField>
        <FormField label="Team">
          <Select
            placeholder="All Teams"
            value={draftFilters.team}
            onChange={(e) => setDraftFilters((p) => ({ ...p, team: e.target.value }))}
            options={TEAMS}
          />
        </FormField>
        <FormField label="Sales Agent">
          <Select
            placeholder="All Agents"
            value={draftFilters.agent}
            onChange={(e) => setDraftFilters((p) => ({ ...p, agent: e.target.value }))}
            options={demoCtx.agents.map((a) => a.name)}
          />
        </FormField>
        <FormField label="Project">
          <Select
            placeholder="All Projects"
            value={draftFilters.project}
            onChange={(e) => setDraftFilters((p) => ({ ...p, project: e.target.value }))}
            options={demoCtx.projects.map((p) => p.name)}
          />
        </FormField>
      </FilterPanel>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {payload.kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      {/* Chart */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-900">{payload.chartTitle}</h2>
          <span className="text-[11px] text-slate-400">Simulated demo analytics</span>
        </div>
        {payload.chartType === "donut" ? (
          <div className="max-w-sm mx-auto">
            <DonutChart data={payload.chartData} />
          </div>
        ) : payload.chartType === "line" ? (
          <AreaLineChart data={payload.chartData} />
        ) : (
          <BarChart
            data={payload.chartData}
            height={220}
            showSecondary={payload.chartData.some((d) => d.secondary !== undefined)}
            primaryLabel="Primary"
            secondaryLabel="Secondary"
          />
        )}
      </Card>

      {/* Table */}
      <DataTable
        columns={payload.columns}
        data={payload.rows}
        loading={loading}
        searchPlaceholder={`Search ${definition.title.toLowerCase()}...`}
      />
    </div>
  );
}
