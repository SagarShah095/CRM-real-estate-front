"use client";

import { useState } from "react";
import Link from "next/link";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { LEAD_STAGES, TODAY_ISO } from "@/data/mockData";
import { formatDate } from "@/utils/formatters";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import Tabs from "@/components/ui/Tabs";
import { Select, Textarea } from "@/components/ui/FormFields";
import EmptyState from "@/components/ui/EmptyState";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  Handshake,
  MessageSquare,
  CheckSquare,
  CalendarDays,
  History,
  Send,
} from "lucide-react";

export default function LeadDetailView({ leadId }) {
  const { toast } = useToast();
  const {
    leads,
    tasks,
    siteVisits,
    updateLeadStage,
    addLeadNote,
    upsertItem,
  } = useDemoData();

  const lead = leads.find((l) => l.id === leadId);
  const [tab, setTab] = useState("timeline");
  const [noteText, setNoteText] = useState("");
  const [quickTaskTitle, setQuickTaskTitle] = useState("");

  if (!lead) {
    return (
      <Card className="p-8">
        <EmptyState
          title="Lead not found"
          description={`No lead record with ID "${leadId}" exists in your demo workspace.`}
          action={
            <Link href="/admin/crm/leads">
              <Button variant="primary">Back to Leads</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const leadTasks = tasks.filter(
    (t) => t.leadId === lead.id || t.leadName === lead.name
  );
  const leadVisits = siteVisits.filter(
    (v) => v.leadId === lead.id || v.leadName === lead.name
  );

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addLeadNote(lead.id, noteText.trim());
    setNoteText("");
    toast.success("Note added to lead timeline.");
  };

  const handleQuickTask = (e) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    upsertItem(
      "tasks",
      {
        createdDate: TODAY_ISO,
        leadId: lead.id,
        leadName: lead.name,
        mobile: lead.mobile,
        project: lead.project,
        category: "Follow Up",
        entityType: "Lead",
        leadStage: lead.stage,
        assignedBy: "Aarav Mehta",
        assignedTo: lead.assignedTo || "Aarav Mehta",
        preSalesAgent: lead.preSalesAgent || "Neha Kulkarni",
        team: lead.team || "Sales Alpha",
        scheduleDate: TODAY_ISO,
        scheduleTime: "16:00",
        title: quickTaskTitle.trim(),
        agenda: "Quick follow-up from lead detail page.",
        remarks: "",
        status: "Pending",
      },
      "TSK"
    );
    setQuickTaskTitle("");
    toast.success("Follow-up task scheduled.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            href="/admin/crm/leads"
            className="mt-0.5 p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-slate-900">{lead.name}</h1>
              <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {lead.id}
              </span>
              <StatusBadge label={lead.stage} dot />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {lead.project} · {lead.config} · Created {formatDate(lead.createdDate)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Stage:</span>
          <Select
            value={lead.stage}
            onChange={(e) => {
              updateLeadStage(lead.id, e.target.value);
              toast.success(`Stage updated to "${e.target.value}".`);
            }}
            options={LEAD_STAGES}
            className="w-48"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Profile Column */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Contact Information
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3 text-slate-700">
                <Phone className="h-4 w-4 text-slate-400" />
                <span className="font-medium">{lead.mobile}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{lead.email || "—"}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>{lead.city || "India"}</span>
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Lead Information
            </h2>
            <dl className="space-y-2.5 text-xs">
              {[
                ["Project Interest", lead.project, Building2],
                ["Configuration", lead.config, Building2],
                ["Budget", lead.budget, Building2],
                ["Lead Source", lead.source, History],
                ["Lead Type", lead.leadType, History],
                ["Assigned Agent", lead.assignedTo, User],
                ["Pre-Sales Agent", lead.preSalesAgent, User],
                ["Channel Partner", lead.channelPartner, Handshake],
                ["Last Follow-up", formatDate(lead.lastFollowUp), CalendarDays],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between gap-3 py-1 border-b border-slate-50 last:border-0"
                >
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-semibold text-slate-800 text-right">{v || "—"}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        {/* Right Tabs Column */}
        <div className="lg:col-span-8 space-y-4">
          <Tabs
            activeTab={tab}
            onChange={setTab}
            tabs={[
              { id: "timeline", label: "Activity Timeline", icon: History, count: lead.timeline?.length || 0 },
              { id: "notes", label: "Notes", icon: MessageSquare, count: lead.notes?.length || 0 },
              { id: "tasks", label: "Tasks", icon: CheckSquare, count: leadTasks.length },
              { id: "visits", label: "Site Visits", icon: MapPin, count: leadVisits.length },
            ]}
          />

          {tab === "timeline" && (
            <Card className="p-5">
              {!lead.timeline?.length ? (
                <EmptyState title="No activity yet" description="Actions on this lead will appear here." />
              ) : (
                <ol className="space-y-4 border-l-2 border-slate-100 pl-4 ml-2">
                  {lead.timeline.map((item) => (
                    <li key={item.id} className="relative">
                      <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">
                          {item.type}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {item.date}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}

          {tab === "notes" && (
            <Card className="p-5 space-y-4">
              <form onSubmit={handleAddNote} className="space-y-2.5">
                <Textarea
                  rows={3}
                  placeholder="Write a follow-up note or customer preference..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm">
                    <Send className="h-3.5 w-3.5" />
                    Add Note
                  </Button>
                </div>
              </form>
              <div className="space-y-3 pt-2 border-t border-slate-100">
                {!lead.notes?.length ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    No notes recorded yet.
                  </p>
                ) : (
                  lead.notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <strong className="text-slate-800">{n.author}</strong>
                        <span>{n.date}</span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                        {n.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}

          {tab === "tasks" && (
            <Card className="p-5 space-y-4">
              <form onSubmit={handleQuickTask} className="flex gap-2">
                <input
                  type="text"
                  value={quickTaskTitle}
                  onChange={(e) => setQuickTaskTitle(e.target.value)}
                  placeholder="Add quick follow-up task for today..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                <Button type="submit" size="sm">
                  Add Task
                </Button>
              </form>
              {leadTasks.length === 0 ? (
                <EmptyState title="No tasks linked" description="Schedule a follow-up task above." />
              ) : (
                <div className="space-y-2.5">
                  {leadTasks.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{t.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formatDate(t.scheduleDate)} · {t.scheduleTime} · {t.assignedTo}
                        </p>
                      </div>
                      <StatusBadge label={t.status} dot />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === "visits" && (
            <Card className="p-5">
              {leadVisits.length === 0 ? (
                <EmptyState
                  title="No site visits recorded"
                  description="Schedule a site visit from the Task Management → Site Visit tab."
                />
              ) : (
                <div className="space-y-3">
                  {leadVisits.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900">{v.title}</p>
                        <StatusBadge label={v.siteVisitStatus} dot />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {formatDate(v.scheduleDate)} at {v.scheduleTime} · {v.visitFrequency} · CP Present: {v.cpPresent}
                      </p>
                      {v.remark && (
                        <p className="text-xs text-slate-600 pt-1">{v.remark}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
