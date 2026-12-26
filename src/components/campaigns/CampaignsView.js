"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO } from "@/data/mockData";
import { formatINR, formatDate } from "@/utils/formatters";
import { PageHeader, KpiCard, Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { BarChart, ProgressBar } from "@/components/ui/Charts";
import { Megaphone, Users, IndianRupee, TrendingUp, Plus, Eye, Pencil } from "lucide-react";

export default function CampaignsView() {
  const { toast } = useToast();
  const { campaigns, projects, upsertItem } = useDemoData();
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    channel: "Meta Ads",
    project: projects[0]?.name || "",
    budget: 250000,
    spend: 0,
    leads: 0,
    qualified: 0,
    bookings: 0,
    startDate: TODAY_ISO,
    endDate: "2027-01-31",
    status: "Active",
  });

  const filtered = useMemo(
    () => (statusFilter ? campaigns.filter((c) => c.status === statusFilter) : campaigns),
    [campaigns, statusFilter]
  );

  const totalLeads = campaigns.reduce((s, c) => s + (Number(c.leads) || 0), 0);
  const totalSpend = campaigns.reduce((s, c) => s + (Number(c.spend) || 0), 0);
  const avgCpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Campaign name is required.");
      return;
    }
    upsertItem(
      "campaigns",
      {
        ...(editing || {}),
        ...form,
        budget: Number(form.budget) || 0,
        spend: Number(form.spend) || 0,
        leads: Number(form.leads) || 0,
        qualified: Number(form.qualified) || 0,
        bookings: Number(form.bookings) || 0,
      },
      "CMP"
    );
    toast.success(editing ? "Campaign updated." : "Campaign created (demo state).");
    setModalOpen(false);
  };

  const columns = [
    { key: "name", label: "Campaign", sortable: true, render: (r) => <div><p className="font-semibold text-slate-900">{r.name}</p><p className="text-[11px] text-slate-500">{r.project}</p></div> },
    { key: "channel", label: "Channel", render: (r) => <StatusBadge label={r.channel} tone="indigo" /> },
    { key: "budget", label: "Budget", render: (r) => formatINR(r.budget) },
    { key: "spend", label: "Spend", sortable: true, render: (r) => formatINR(r.spend) },
    { key: "leads", label: "Leads", sortable: true, render: (r) => <span className="font-bold text-slate-900">{r.leads}</span> },
    { key: "cpl", label: "CPL", render: (r) => `₹${r.leads > 0 ? Math.round(r.spend / r.leads).toLocaleString("en-IN") : 0}` },
    { key: "bookings", label: "Bookings", sortable: true },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "View Performance", icon: Eye, onClick: () => setSelected(r) },
            { label: "Edit Campaign", icon: Pencil, onClick: () => { setEditing(r); setForm({ ...r }); setModalOpen(true); } },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campaigns"
        subtitle="Track acquisition campaigns, ad spend, cost per lead, and booking attribution."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null);
              setForm({
                name: "",
                channel: "Meta Ads",
                project: projects[0]?.name || "",
                budget: 250000,
                spend: 0,
                leads: 0,
                qualified: 0,
                bookings: 0,
                startDate: TODAY_ISO,
                endDate: "2027-01-31",
                status: "Active",
              });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add Campaign</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Active Campaigns" value={campaigns.filter((c) => c.status === "Active").length} icon={Megaphone} accent="blue" />
        <KpiCard label="Total Leads" value={totalLeads} icon={Users} accent="sky" />
        <KpiCard label="Total Ad Spend" value={formatINR(totalSpend)} icon={IndianRupee} accent="indigo" />
        <KpiCard label="Average CPL" value={`₹${avgCpl.toLocaleString("en-IN")}`} icon={TrendingUp} accent="emerald" />
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Leads vs Qualified by Campaign</h2>
        <BarChart
          data={campaigns.slice(0, 6).map((c) => ({
            label: c.name.split(" ").slice(0, 2).join(" "),
            value: c.leads,
            secondary: c.qualified,
          }))}
          height={200}
          showSecondary
          primaryLabel="Total Leads"
          secondaryLabel="Qualified"
        />
      </Card>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search campaign, channel, project..."
        onRowClick={(r) => setSelected(r)}
        toolbarRight={
          <Select placeholder="All Statuses" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={["Active", "Paused", "Completed"]} className="w-36" />
        }
      />

      <Drawer isOpen={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || "Campaign"} subtitle={`${selected?.channel || ""} · ${selected?.project || ""}`}>
        {selected && (
          <div className="space-y-5 text-xs">
            <StatusBadge label={selected.status} dot />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Leads</p><p className="text-lg font-bold text-slate-900 mt-0.5">{selected.leads}</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Qualified</p><p className="text-lg font-bold text-slate-900 mt-0.5">{selected.qualified}</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Bookings</p><p className="text-lg font-bold text-emerald-700 mt-0.5">{selected.bookings}</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Avg CPL</p><p className="text-lg font-bold text-blue-700 mt-0.5">₹{selected.leads > 0 ? Math.round(selected.spend / selected.leads) : 0}</p></div>
            </div>
            <ProgressBar
              label="Budget Utilization"
              value={selected.spend}
              max={selected.budget}
              valueLabel={`${formatINR(selected.spend)} / ${formatINR(selected.budget)}`}
            />
            <p className="text-slate-500">
              Duration: {formatDate(selected.startDate)} – {formatDate(selected.endDate)}
            </p>
          </div>
        )}
      </Drawer>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Campaign" : "Add Campaign"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>{editing ? "Save Changes" : "Create Campaign"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Campaign Name" required className="sm:col-span-2"><Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></FormField>
          <FormField label="Channel"><Select value={form.channel} onChange={(e) => setForm((p) => ({ ...p, channel: e.target.value }))} options={["Meta Ads", "Google Ads", "MagicBricks", "99acres", "LinkedIn Ads", "Outdoor & Print"]} /></FormField>
          <FormField label="Project"><Select value={form.project} onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))} options={projects.map((p) => p.name)} /></FormField>
          <FormField label="Budget (₹)"><Input type="number" value={form.budget} onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))} /></FormField>
          <FormField label="Spend (₹)"><Input type="number" value={form.spend} onChange={(e) => setForm((p) => ({ ...p, spend: e.target.value }))} /></FormField>
          <FormField label="Start Date"><Input type="date" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} /></FormField>
          <FormField label="End Date"><Input type="date" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} /></FormField>
          <FormField label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={["Active", "Paused", "Completed"]} /></FormField>
        </form>
      </Modal>
    </div>
  );
}
