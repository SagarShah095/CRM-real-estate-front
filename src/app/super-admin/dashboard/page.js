"use client";

import Link from "next/link";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { formatINR } from "@/utils/formatters";
import { Card, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { DonutChart } from "@/components/ui/Charts";
import {
  TrendingUp,
  Building2,
  Users,
  LifeBuoy,
  Plus,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  KeyRound,
  CreditCard,
  UsersRound,
} from "lucide-react";

export default function SuperAdminDashboardPage() {
  const { tenants, tickets, auditLogs, refreshFromApi, apiStatus } = useDemoData();

  const activeTenants = tenants.filter((t) => t.status === "Active");
  const totalMrr = activeTenants.reduce((s, t) => s + (Number(t.mrr) || 0), 0);
  const totalSeats = tenants.reduce((s, t) => s + (Number(t.usedSeats) || 0), 0);
  const openTickets = tickets.filter((t) => t.status !== "Solved").length;

  const planMix = [
    { label: "Enterprise", value: tenants.filter((t) => t.plan === "Enterprise").length, color: "#4f46e5" },
    { label: "Pro", value: tenants.filter((t) => t.plan === "Pro").length, color: "#6366f1" },
    { label: "Basic", value: tenants.filter((t) => t.plan === "Basic").length, color: "#94a3b8" },
  ].filter((x) => x.value > 0);

  return (
    <SuperAdminLayout breadcrumb="Command Center">
      <div className="space-y-6">
        {/* Distinct Dark Executive HQ Hero Banner */}
        <div className="rounded-2xl bg-[#0B1120] border border-slate-800 p-6 sm:p-7 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-lg shadow-slate-900/15">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              <ShieldCheck className="h-3 w-3" />
              SaaS Owner Control Plane
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              HQ Command Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              Manage all client companies, feature licenses, billing, internal team members, and support queues across CRM Software.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={refreshFromApi}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${apiStatus === "syncing" ? "animate-spin" : ""}`} />
              <span>Sync API</span>
            </button>
            <Link
              href="/super-admin/tenants?action=new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-md shadow-indigo-900/40 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Provision Client</span>
            </Link>
          </div>
        </div>

        {/* Platform KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard label="Monthly Revenue (MRR)" value={formatINR(totalMrr)} icon={TrendingUp} accent="indigo" href="/super-admin/billing" />
          <KpiCard label="Active Client Companies" value={activeTenants.length} sublabel={`${tenants.length} total tenants`} icon={Building2} accent="violet" href="/super-admin/tenants" />
          <KpiCard label="Active Licensed Users" value={totalSeats} icon={Users} accent="slate" href="/super-admin/licensing" />
          <KpiCard label="Open Client Tickets" value={openTickets} icon={LifeBuoy} accent="amber" href="/super-admin/support" />
        </div>

        {/* Quick Control Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { title: "Feature Licensing", desc: "Toggle CRM modules ON/OFF per client company.", href: "/super-admin/licensing", icon: KeyRound },
            { title: "Billing & Invoices", desc: "Track subscriptions, dues, and cleared invoices.", href: "/super-admin/billing", icon: CreditCard },
            { title: "Internal Company Team", desc: "Manage your onboarding, support & billing staff.", href: "/super-admin/team", icon: UsersRound },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <Link key={tile.title} href={tile.href}>
                <Card className="p-4 hover:border-indigo-400 transition-colors flex items-start gap-3.5 group">
                  <div className="h-10 w-10 rounded-xl bg-[#0B1120] text-indigo-300 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                      {tile.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {tile.desc}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-8 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Registered Client Companies</h2>
              <Link href="/super-admin/tenants" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline">
                Manage all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {tenants.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="No client companies loaded yet"
                description="Provision your first client company or click Sync API to fetch live tenants from the backend."
                action={
                  <Link href="/super-admin/tenants?action=new">
                    <Button variant="primary" size="sm">
                      <Plus className="h-3.5 w-3.5" />
                      Provision Client
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="table-scroll">
                <table className="w-full text-left border-collapse min-w-[520px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 pr-4">Company</th>
                      <th className="py-2.5 px-3">Plan</th>
                      <th className="py-2.5 px-3">Seats</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {tenants.slice(0, 8).map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-slate-900">{t.companyName}</p>
                          <p className="text-[11px] text-slate-500">{t.email}</p>
                        </td>
                        <td className="py-3 px-3"><StatusBadge label={t.plan} tone="indigo" /></td>
                        <td className="py-3 px-3 text-slate-600">{t.usedSeats}/{t.seats}</td>
                        <td className="py-3 px-3"><StatusBadge label={t.status} dot /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card className="lg:col-span-4 p-5 space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Plan Distribution</h2>
              <p className="text-xs text-slate-500">Live breakdown by tier</p>
            </div>
            {planMix.length === 0 ? (
              <EmptyState title="No plans to display" description="Client companies will appear here once loaded." />
            ) : (
              <DonutChart data={planMix} centerLabel="Clients" centerValue={tenants.length} />
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800">Audit Trail</h3>
                <Link href="/super-admin/security" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                  View all
                </Link>
              </div>
              {auditLogs.length === 0 ? (
                <p className="text-xs text-slate-400">No actions recorded in this session yet.</p>
              ) : (
                auditLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="flex items-start gap-2.5 text-xs">
                    <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{log.action}</p>
                      <p className="text-[11px] text-slate-500 truncate">{log.target}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </SuperAdminLayout>
  );
}
