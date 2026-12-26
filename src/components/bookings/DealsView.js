"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { formatINR, formatDate } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { ProgressBar } from "@/components/ui/Charts";
import { Briefcase, TrendingUp, CheckCircle2, IndianRupee, Plus, Eye, Pencil } from "lucide-react";

const DEAL_STAGES = ["Qualification", "Site Visit", "Proposal Sent", "Negotiation", "Closed Won"];

export default function DealsView() {
  const { toast } = useToast();
  const { deals, projects, agents, upsertItem } = useDemoData();
  const [stageFilter, setStageFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    dealName: "",
    customer: "",
    project: projects[0]?.name || "",
    value: 15000000,
    stage: "Qualification",
    probability: 50,
    owner: agents[0]?.name || "",
    expectedClose: "2027-01-31",
    source: "Referral",
  });

  const filtered = useMemo(
    () => (stageFilter ? deals.filter((d) => d.stage === stageFilter) : deals),
    [deals, stageFilter]
  );

  const pipelineVal = deals.reduce((s, d) => s + (Number(d.value) || 0), 0);
  const weightedVal = deals.reduce(
    (s, d) => s + (Number(d.value) || 0) * ((Number(d.probability) || 0) / 100),
    0
  );

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.dealName.trim() || !form.customer.trim()) {
      toast.error("Deal name and customer are required.");
      return;
    }
    upsertItem(
      "deals",
      {
        ...(editing || {}),
        ...form,
        value: Number(form.value) || 0,
        probability: Number(form.probability) || 0,
      },
      "DL"
    );
    toast.success(editing ? "Deal updated." : "Deal added to pipeline.");
    setModalOpen(false);
  };

  const columns = [
    { key: "id", label: "Deal ID", render: (r) => <span className="font-mono font-semibold text-blue-600">{r.id}</span> },
    { key: "dealName", label: "Deal", sortable: true, render: (r) => <div><p className="font-semibold text-slate-900">{r.dealName}</p><p className="text-[11px] text-slate-500">{r.project}</p></div> },
    { key: "value", label: "Value", sortable: true, render: (r) => <span className="font-semibold text-slate-900">{formatINR(r.value)}</span> },
    { key: "stage", label: "Stage", render: (r) => <StatusBadge label={r.stage} dot /> },
    { key: "probability", label: "Probability", sortable: true, render: (r) => <span className="font-semibold text-slate-700">{r.probability}%</span> },
    { key: "owner", label: "Owner" },
    { key: "expectedClose", label: "Expected Close", render: (r) => formatDate(r.expectedClose) },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "View Details", icon: Eye, onClick: () => setSelected(r) },
            {
              label: "Edit Deal",
              icon: Pencil,
              onClick: () => {
                setEditing(r);
                setForm({ ...r });
                setModalOpen(true);
              },
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Deals Pipeline"
        subtitle="Manage high-value property opportunities from qualification to closure."
        badge="Bookings"
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null);
              setForm({
                dealName: "",
                customer: "",
                project: projects[0]?.name || "",
                value: 15000000,
                stage: "Qualification",
                probability: 50,
                owner: agents[0]?.name || "",
                expectedClose: "2027-01-31",
                source: "Referral",
              });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add Deal</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Active Deals" value={deals.length} icon={Briefcase} accent="blue" />
        <KpiCard label="Pipeline Value" value={formatINR(pipelineVal)} icon={IndianRupee} accent="indigo" />
        <KpiCard label="Weighted Forecast" value={formatINR(weightedVal)} icon={TrendingUp} accent="violet" />
        <KpiCard label="Closed Won" value={deals.filter((d) => d.stage === "Closed Won").length} icon={CheckCircle2} accent="emerald" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search deal, customer, project, owner..."
        onRowClick={(r) => setSelected(r)}
        toolbarRight={
          <Select
            placeholder="All Stages"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            options={DEAL_STAGES}
            className="w-40"
          />
        }
      />

      <Drawer
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.dealName || "Deal Details"}
        subtitle={`${selected?.id || ""} · ${selected?.project || ""}`}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <StatusBadge label={selected.stage} dot />
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              {[
                ["Customer", selected.customer],
                ["Project", selected.project],
                ["Deal Value", formatINR(selected.value)],
                ["Owner", selected.owner],
                ["Source", selected.source],
                ["Expected Close", formatDate(selected.expectedClose)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1 border-b border-slate-200/50 last:border-0">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-semibold text-slate-900">{v}</span>
                </div>
              ))}
            </div>
            <ProgressBar
              label="Win Probability"
              value={selected.probability}
              max={100}
              valueLabel={`${selected.probability}%`}
              color={selected.probability >= 75 ? "bg-emerald-500" : "bg-blue-600"}
            />
          </div>
        )}
      </Drawer>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Deal" : "Add New Deal"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>{editing ? "Save Changes" : "Create Deal"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Deal Name" required className="sm:col-span-2"><Input value={form.dealName} onChange={(e) => setForm((p) => ({ ...p, dealName: e.target.value }))} /></FormField>
          <FormField label="Customer" required><Input value={form.customer} onChange={(e) => setForm((p) => ({ ...p, customer: e.target.value }))} /></FormField>
          <FormField label="Project"><Select value={form.project} onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))} options={projects.map((p) => p.name)} /></FormField>
          <FormField label="Deal Value (₹)"><Input type="number" value={form.value} onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))} /></FormField>
          <FormField label="Probability (%)"><Input type="number" min="0" max="100" value={form.probability} onChange={(e) => setForm((p) => ({ ...p, probability: e.target.value }))} /></FormField>
          <FormField label="Stage"><Select value={form.stage} onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))} options={DEAL_STAGES} /></FormField>
          <FormField label="Owner"><Select value={form.owner} onChange={(e) => setForm((p) => ({ ...p, owner: e.target.value }))} options={agents.map((a) => a.name)} /></FormField>
          <FormField label="Expected Close"><Input type="date" value={form.expectedClose} onChange={(e) => setForm((p) => ({ ...p, expectedClose: e.target.value }))} /></FormField>
          <FormField label="Source"><Input value={form.source} onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))} /></FormField>
        </form>
      </Modal>
    </div>
  );
}
