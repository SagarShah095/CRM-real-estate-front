"use client";

import { useState } from "react";
import Link from "next/link";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO } from "@/data/mockData";
import { formatDate } from "@/utils/formatters";
import { Card, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  Users,
  CalendarCheck,
  Building2,
  Send,
} from "lucide-react";

export default function ChannelPartnerDetailView({ partnerId }) {
  const { toast } = useToast();
  const { channelPartners, leads, siteVisits, upsertItem } = useDemoData();
  const [activityNote, setActivityNote] = useState("");

  const cp = channelPartners.find((c) => c.id === partnerId);

  if (!cp) {
    return (
      <Card className="p-8">
        <EmptyState
          title="Channel Partner not found"
          description={`No Channel Partner with ID "${partnerId}" was found.`}
          action={
            <Link href="/admin/crm/channel-partner">
              <Button variant="primary">Back to Channel Partners</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const linkedLeads = leads.filter((l) => l.channelPartner === cp.name);
  const linkedVisits = siteVisits.filter((v) => v.channelPartner === cp.name);

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!activityNote.trim()) return;
    const actId = `act-${(cp.activities?.length || 0) + 1}-${TODAY_ISO}`;
    upsertItem(
      "channelPartners",
      {
        ...cp,
        activities: [
          { id: actId, date: TODAY_ISO, note: activityNote.trim() },
          ...(cp.activities || []),
        ],
      },
      "CP"
    );
    setActivityNote("");
    toast.success("Activity logged.");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <Link
          href="/admin/crm/channel-partner"
          className="mt-0.5 p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-bold text-slate-900">{cp.name}</h1>
            <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {cp.id}
            </span>
            <StatusBadge label={cp.category} />
            <StatusBadge label={cp.status} dot />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Partner since {formatDate(cp.joinedDate)} · Sourcing Manager: {cp.sourcingManager}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="Leads Submitted" value={cp.leadsSubmitted} icon={Users} accent="blue" />
        <KpiCard label="Site Visits Completed" value={cp.visitsCompleted} icon={MapPin} accent="violet" />
        <KpiCard label="Bookings Closed" value={cp.bookingsDone} icon={CalendarCheck} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Contact & RERA Details
          </h2>
          <div className="space-y-3 text-xs text-slate-700">
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-slate-400" />
              <span className="font-semibold">{cp.owner}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-slate-400" />
              <span>{cp.mobile}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{cp.email || "—"}</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span className="font-mono font-semibold">{cp.rera}</span>
            </div>
            <div className="flex items-start gap-3">
              <Building2 className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{cp.address}</span>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-8 space-y-5">
          <Card className="p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Activity Log</h2>
            <form onSubmit={handleAddActivity} className="flex gap-2">
              <input
                type="text"
                value={activityNote}
                onChange={(e) => setActivityNote(e.target.value)}
                placeholder="Log a call, meeting, or commission update..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
              />
              <Button type="submit" size="sm">
                <Send className="h-3.5 w-3.5" />
                Log
              </Button>
            </form>
            <div className="space-y-2.5">
              {!cp.activities?.length ? (
                <p className="text-xs text-slate-400 py-3">No activities logged yet.</p>
              ) : (
                cp.activities.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 flex items-start justify-between gap-3 text-xs"
                  >
                    <p className="text-slate-700">{a.note}</p>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {formatDate(a.date)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Linked Leads ({linkedLeads.length})
              </h3>
              {linkedLeads.length === 0 ? (
                <p className="text-xs text-slate-400">No linked leads in current demo slice.</p>
              ) : (
                linkedLeads.map((l) => (
                  <Link
                    key={l.id}
                    href={`/admin/crm/leads/${l.id}`}
                    className="block rounded-xl border border-slate-200 p-3 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">{l.name}</span>
                      <StatusBadge label={l.stage} />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{l.project} · {l.mobile}</p>
                  </Link>
                ))
              )}
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Linked Site Visits ({linkedVisits.length})
              </h3>
              {linkedVisits.length === 0 ? (
                <p className="text-xs text-slate-400">No site visits linked yet.</p>
              ) : (
                linkedVisits.map((v) => (
                  <div key={v.id} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">{v.leadName}</span>
                      <StatusBadge label={v.siteVisitStatus} />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {formatDate(v.scheduleDate)} · {v.project}
                    </p>
                  </div>
                ))
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
