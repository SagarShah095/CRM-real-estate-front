"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useDemoData } from "@/context/DemoDataContext";
import { TEAMS, TODAY_ISO } from "@/data/mockData";
import { Select } from "@/components/ui/FormFields";
import {
  Users,
  UserPlus,
  Repeat,
  UserX,
  UserMinus,
  ListTodo,
  MapPin,
  PhoneCall,
  PhoneIncoming,
  Handshake,
  Contact,
  Video,
  CalendarCheck,
} from "lucide-react";

function StatBox({ label, value, icon: Icon, iconTone, href }) {
  const inner = (
    <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 flex items-center justify-between gap-3 hover:border-blue-300 hover:shadow-xs transition-all h-full">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-900 tracking-tight leading-none mt-1.5">
          {value}
        </p>
      </div>
      <div
        className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </div>
    </div>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {inner}
    </Link>
  ) : (
    inner
  );
}

function ActivityRow({ icon: Icon, iconTone, label, value, href }) {
  const row = (
    <div className="flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-xs font-medium text-slate-700 truncate">{label}</span>
      </div>
      <span
        className={`text-sm font-bold shrink-0 ${
          Number(value) > 0 ? "text-slate-900" : "text-slate-300"
        }`}
      >
        {value}
      </span>
    </div>
  );
  return href ? <Link href={href}>{row}</Link> : row;
}

export default function AdminDashboardView() {
  const { leads, tasks, siteVisits, agents, dashboardSummary, dashboardDaily } =
    useDemoData();

  const [allTeam, setAllTeam] = useState("");
  const [allAgent, setAllAgent] = useState("");
  const [todayTeam, setTodayTeam] = useState("");
  const [todayAgent, setTodayAgent] = useState("");
  const [actTeam, setActTeam] = useState("");
  const [actAgent, setActAgent] = useState("");

  const filterList = (list, team, agent) =>
    list.filter((item) => {
      if (team && item.team !== team) return false;
      if (agent && item.assignedTo !== agent) return false;
      return true;
    });

  const allLeadsFiltered = useMemo(
    () => filterList(leads, allTeam, allAgent),
    [leads, allTeam, allAgent]
  );
  const todayLeadsFiltered = useMemo(
    () =>
      filterList(leads, todayTeam, todayAgent).filter(
        (l) => l.createdDate === TODAY_ISO
      ),
    [leads, todayTeam, todayAgent]
  );
  const todayTasksFiltered = useMemo(
    () =>
      filterList(tasks, todayTeam, todayAgent).filter(
        (t) => t.scheduleDate === TODAY_ISO
      ),
    [tasks, todayTeam, todayAgent]
  );
  const todayVisitsFiltered = useMemo(
    () =>
      filterList(siteVisits, todayTeam, todayAgent).filter(
        (v) => v.scheduleDate === TODAY_ISO
      ),
    [siteVisits, todayTeam, todayAgent]
  );
  const actTasks = useMemo(
    () => filterList(tasks, actTeam, actAgent),
    [tasks, actTeam, actAgent]
  );
  const actVisits = useMemo(
    () => filterList(siteVisits, actTeam, actAgent),
    [siteVisits, actTeam, actAgent]
  );

  const agentOptions = agents.map((a) => a.name);

  return (
    <div className="space-y-4">
      {/* SECTION 1: All Leads (Exact Screenshot #1 Layout) */}
      <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h2 className="text-[13px] font-bold text-slate-900">All Leads</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              placeholder="Select Team"
              value={allTeam}
              onChange={(e) => setAllTeam(e.target.value)}
              options={TEAMS}
              className="w-40 !py-1.5"
            />
            <Select
              placeholder="Select Sales Agent"
              value={allAgent}
              onChange={(e) => setAllAgent(e.target.value)}
              options={agentOptions}
              className="w-44 !py-1.5"
            />
          </div>
        </div>
        <div className="p-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
          <StatBox
            label="Total Leads"
            value={!allTeam && !allAgent ? dashboardSummary?.totalLeads ?? allLeadsFiltered.length : allLeadsFiltered.length}
            icon={Users}
            iconTone="bg-blue-50 text-blue-600"
            href="/admin/crm/leads"
          />
          <StatBox
            label="Fresh Leads"
            value={!allTeam && !allAgent ? dashboardSummary?.freshLeads ?? allLeadsFiltered.filter((l) => l.leadType === "Fresh").length : allLeadsFiltered.filter((l) => l.leadType === "Fresh").length}
            icon={UserPlus}
            iconTone="bg-emerald-50 text-emerald-600"
            href="/admin/crm/leads?type=Fresh"
          />
          <StatBox
            label="Returning"
            value={!allTeam && !allAgent ? dashboardSummary?.returningLeads ?? allLeadsFiltered.filter((l) => l.leadType === "Returning").length : allLeadsFiltered.filter((l) => l.leadType === "Returning").length}
            icon={Repeat}
            iconTone="bg-indigo-50 text-indigo-600"
            href="/admin/crm/leads?type=Returning"
          />
          <StatBox
            label="Untouched"
            value={!allTeam && !allAgent ? dashboardSummary?.untouchedLeads ?? allLeadsFiltered.filter((l) => l.untouched).length : allLeadsFiltered.filter((l) => l.untouched).length}
            icon={UserX}
            iconTone="bg-amber-50 text-amber-600"
            href="/admin/crm/leads?filter=untouched"
          />
          <StatBox
            label="Unassigned"
            value={!allTeam && !allAgent ? dashboardSummary?.unassignedLeads ?? allLeadsFiltered.filter((l) => !l.assignedTo || l.assignedTo === "Unassigned").length : allLeadsFiltered.filter((l) => !l.assignedTo || l.assignedTo === "Unassigned").length}
            icon={UserMinus}
            iconTone="bg-rose-50 text-rose-600"
            href="/admin/crm/leads?filter=unassigned"
          />
        </div>
      </section>

      {/* SECTION 2: Today's Leads (Exact Screenshot #1 Layout) */}
      <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h2 className="text-[13px] font-bold text-slate-900">Today&apos;s Leads</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              placeholder="Select Team"
              value={todayTeam}
              onChange={(e) => setTodayTeam(e.target.value)}
              options={TEAMS}
              className="w-40 !py-1.5"
            />
            <Select
              placeholder="Select Sales Agent"
              value={todayAgent}
              onChange={(e) => setTodayAgent(e.target.value)}
              options={agentOptions}
              className="w-44 !py-1.5"
            />
          </div>
        </div>
        <div className="p-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
          <StatBox
            label="Leads"
            value={!todayTeam && !todayAgent ? dashboardDaily?.totalLeads ?? todayLeadsFiltered.length : todayLeadsFiltered.length}
            icon={Users}
            iconTone="bg-blue-50 text-blue-600"
            href="/admin/crm/leads?date=today"
          />
          <StatBox
            label="Fresh Leads"
            value={!todayTeam && !todayAgent ? dashboardDaily?.freshLeads ?? todayLeadsFiltered.filter((l) => l.leadType === "Fresh").length : todayLeadsFiltered.filter((l) => l.leadType === "Fresh").length}
            icon={UserPlus}
            iconTone="bg-emerald-50 text-emerald-600"
            href="/admin/crm/leads?type=Fresh&date=today"
          />
          <StatBox
            label="Returning"
            value={!todayTeam && !todayAgent ? dashboardDaily?.returningLeads ?? todayLeadsFiltered.filter((l) => l.leadType === "Returning").length : todayLeadsFiltered.filter((l) => l.leadType === "Returning").length}
            icon={Repeat}
            iconTone="bg-indigo-50 text-indigo-600"
            href="/admin/crm/leads?type=Returning&date=today"
          />
          <StatBox
            label="Tasks"
            value={!todayTeam && !todayAgent ? dashboardDaily?.tasks ?? todayTasksFiltered.length : todayTasksFiltered.length}
            icon={ListTodo}
            iconTone="bg-amber-50 text-amber-600"
            href="/admin/tasks?tab=tasks"
          />
          <StatBox
            label="Site Visits"
            value={!todayTeam && !todayAgent ? dashboardDaily?.siteVisits ?? todayVisitsFiltered.length : todayVisitsFiltered.length}
            icon={MapPin}
            iconTone="bg-rose-50 text-rose-600"
            href="/admin/tasks?tab=site-visit"
          />
        </div>
      </section>

      {/* SECTION 3: Today's Activities Report — 3-Column Grouped Layout (Exact Screenshot #1) */}
      <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100">
          <h2 className="text-[13px] font-bold text-slate-900">
            Today&apos;s Activities Report
          </h2>
        </div>

        <div className="px-4 py-3 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50/40">
          <Select
            placeholder="Select Team"
            value={actTeam}
            onChange={(e) => setActTeam(e.target.value)}
            options={TEAMS}
            className="!py-1.5"
          />
          <Select
            placeholder="Select Sales Agent"
            value={actAgent}
            onChange={(e) => setActAgent(e.target.value)}
            options={agentOptions}
            className="sm:col-span-1 lg:col-span-2 !py-1.5"
          />
        </div>

        <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Column 1: Activities */}
          <div className="rounded-xl border border-slate-200/80 p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-800 pb-2.5 mb-1 border-b border-slate-100">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Activities
            </p>
            <div className="divide-y divide-slate-50">
              <ActivityRow
                icon={ListTodo}
                iconTone="bg-amber-50 text-amber-600"
                label="Tasks"
                value={actTasks.length}
                href="/admin/tasks?tab=tasks"
              />
              <ActivityRow
                icon={Video}
                iconTone="bg-sky-50 text-sky-600"
                label="Meetings"
                value={actTasks.filter((t) => String(t.category).toLowerCase() === "meeting").length}
                href="/admin/tasks?tab=tasks"
              />
              <ActivityRow
                icon={CalendarCheck}
                iconTone="bg-emerald-50 text-emerald-600"
                label="Site Visit Scheduled"
                value={actVisits.filter((v) => String(v.siteVisitStatus).toLowerCase() === "scheduled").length}
                href="/admin/tasks?tab=site-visit"
              />
              <ActivityRow
                icon={MapPin}
                iconTone="bg-blue-50 text-blue-600"
                label="Site Visit Completed"
                value={actVisits.filter((v) => String(v.siteVisitStatus).toLowerCase() === "completed").length}
                href="/admin/tasks?tab=site-visit"
              />
            </div>
          </div>

          {/* Column 2: Offline Communication */}
          <div className="rounded-xl border border-slate-200/80 p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-800 pb-2.5 mb-1 border-b border-slate-100">
              <span className="h-2 w-2 rounded-full bg-indigo-600" />
              Offline Communication
            </p>
            <div className="divide-y divide-slate-50">
              <ActivityRow
                icon={PhoneCall}
                iconTone="bg-sky-50 text-sky-600"
                label="Total Offline Calls"
                value={dashboardDaily?.offlineCalls ?? 0}
                href="/admin/reports/offline-calls"
              />
              <ActivityRow
                icon={Users}
                iconTone="bg-indigo-50 text-indigo-600"
                label="Calls To Lead"
                value={dashboardDaily?.callsToLead ?? actTasks.filter((t) => String(t.category).toLowerCase() === "call").length}
                href="/admin/reports/call-analysis"
              />
              <ActivityRow
                icon={Contact}
                iconTone="bg-blue-50 text-blue-600"
                label="Calls To Contact"
                value={dashboardDaily?.callsToContact ?? 0}
                href="/admin/reports/communication-logs"
              />
              <ActivityRow
                icon={Handshake}
                iconTone="bg-slate-100 text-slate-600"
                label="Calls To Channel Partner"
                value={dashboardDaily?.callsToCP ?? 0}
                href="/admin/reports/cp-activity"
              />
            </div>
          </div>

          {/* Column 3: IVR System */}
          <div className="rounded-xl border border-slate-200/80 p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-800 pb-2.5 mb-1 border-b border-slate-100">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              IVR System
            </p>
            <div className="divide-y divide-slate-50">
              <ActivityRow
                icon={PhoneIncoming}
                iconTone="bg-sky-50 text-sky-600"
                label="Total IVR Calls"
                value={dashboardDaily?.ivrCalls ?? 0}
                href="/admin/reports/virtual-calls"
              />
              <ActivityRow
                icon={Users}
                iconTone="bg-indigo-50 text-indigo-600"
                label="Calls To Lead"
                value={dashboardDaily?.ivrCallsToLead ?? 0}
                href="/admin/reports/virtual-calls"
              />
              <ActivityRow
                icon={Contact}
                iconTone="bg-blue-50 text-blue-600"
                label="Calls To Contact"
                value={dashboardDaily?.ivrCallsToContact ?? 0}
                href="/admin/reports/virtual-calls"
              />
              <ActivityRow
                icon={Handshake}
                iconTone="bg-slate-100 text-slate-600"
                label="Calls To Channel Partner"
                value={dashboardDaily?.ivrCallsToCP ?? 0}
                href="/admin/reports/virtual-calls"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
