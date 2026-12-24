"use client";

import { useState } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { downloadCSV } from "@/utils/formatters";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { ProgressBar } from "@/components/ui/Charts";
import EmptyState from "@/components/ui/EmptyState";
import {
  Building2,
  MapPin,
  CheckCircle2,
  Layers,
  ShieldCheck,
  LayoutGrid,
  List,
  Pencil,
} from "lucide-react";

function ProjectKpiBox({ label, value, icon: Icon, iconTone }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 px-4 py-3.5 flex items-center justify-between gap-3 shadow-2xs">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-900 leading-none mt-1.5">{value}</p>
      </div>
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
        <Icon className="h-[18px] w-[18px]" />
      </div>
    </div>
  );
}

const EMPTY_FORM = {
  name: "",
  location: "",
  type: "Residential",
  config: "2 & 3 BHK",
  totalUnits: 100,
  startingPrice: "₹95 L",
  avgRate: "₹7,500/sq.ft",
  rera: "",
  possession: "Dec 2028",
  status: "Active",
};

export default function ProjectsView() {
  const { toast } = useToast();
  const { projects, upsertItem } = useDemoData();
  const [viewMode, setViewMode] = useState("table");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDrawerOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...EMPTY_FORM, ...p });
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.name.trim() || !form.location.trim()) {
      toast.error("Project name and location are required.");
      return;
    }
    const res = await upsertItem(
      "projects",
      {
        ...(editing || {}),
        ...form,
        totalUnits: Number(form.totalUnits) || 100,
        availableUnits: editing?.availableUnits ?? (Number(form.totalUnits) || 100),
        bookedUnits: editing?.bookedUnits ?? 0,
      },
      "PRJ"
    );
    if (res?.success === false) {
      toast.error(res.message || "Failed to save project.");
      return;
    }
    toast.success(editing ? "Project updated." : "Project created.");
    setDrawerOpen(false);
  };

  const totalUnits = projects.reduce((a, p) => a + (p.totalUnits || 0), 0);
  const available = projects.reduce((a, p) => a + (p.availableUnits || 0), 0);
  const booked = projects.reduce((a, p) => a + (p.bookedUnits || 0), 0);

  const columns = [
    {
      key: "name",
      label: "Project Name",
      sortable: true,
      render: (r) => <span className="font-semibold text-blue-600">{r.name}</span>,
    },
    { key: "type", label: "Type" },
    { key: "location", label: "Location" },
    { key: "config", label: "Configuration" },
    { key: "startingPrice", label: "Starting Price" },
    { key: "totalUnits", label: "Total Units", sortable: true },
    { key: "availableUnits", label: "Available", sortable: true },
    { key: "bookedUnits", label: "Booked", sortable: true },
    {
      key: "rera",
      label: "RERA Number",
      render: (r) => <span className="font-mono text-[11px]">{r.rera || "—"}</span>,
    },
    { key: "possession", label: "Possession" },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status || "Active"} dot /> },
    {
      key: "action",
      label: "Action",
      render: (r) => (
        <RowActionMenu
          items={[{ label: "Edit Project", icon: Pencil, onClick: () => openEdit(r) }]}
        />
      ),
    },
  ];

  const headerActions = (
    <>
      <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden bg-white">
        <button
          type="button"
          onClick={() => setViewMode("table")}
          className={`h-8 w-8 flex items-center justify-center cursor-pointer transition-colors ${
            viewMode === "table" ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"
          }`}
          title="Table view"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setViewMode("grid")}
          className={`h-8 w-8 border-l border-slate-200 flex items-center justify-center cursor-pointer transition-colors ${
            viewMode === "grid" ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"
          }`}
          title="Card view"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
        </button>
      </div>
      <Button variant="primary" size="sm" onClick={openCreate}>
        Add Project
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          downloadCSV("crm-software-projects.csv", projects);
          toast.success("Projects exported.");
        }}
      >
        Export
      </Button>
    </>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ProjectKpiBox label="Total Projects" value={projects.length} icon={Building2} iconTone="bg-blue-50 text-blue-600" />
        <ProjectKpiBox label="Total Units" value={totalUnits} icon={Layers} iconTone="bg-indigo-50 text-indigo-600" />
        <ProjectKpiBox label="Available Units" value={available} icon={MapPin} iconTone="bg-sky-50 text-sky-600" />
        <ProjectKpiBox label="Booked Units" value={booked} icon={CheckCircle2} iconTone="bg-emerald-50 text-emerald-600" />
      </div>

      {viewMode === "table" ? (
        <DataTable
          title="Projects"
          subtitle="Manage active residential, commercial, and luxury developments."
          columns={columns}
          data={projects}
          searchKeys={["name", "location", "type", "config", "rera"]}
          headerActions={headerActions}
        />
      ) : (
        <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-[13px] font-bold text-slate-900">
                Projects ({projects.length})
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Manage active residential, commercial, and luxury developments.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">{headerActions}</div>
          </div>
          <div className="p-4">
            {projects.length === 0 ? (
              <EmptyState title="No Data Found" description="No projects returned from the API yet." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {projects.map((p) => (
                  <Card key={p.id} className="p-4 space-y-3.5 hover:border-blue-300 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                          {p.type}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-0.5">{p.name}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {p.location}
                        </p>
                      </div>
                      <StatusBadge label={p.status || "Active"} dot />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 p-2">
                        <p className="text-slate-500 text-[10px]">Configuration</p>
                        <p className="font-semibold text-slate-900 mt-0.5">{p.config}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2">
                        <p className="text-slate-500 text-[10px]">Starting From</p>
                        <p className="font-semibold text-slate-900 mt-0.5">{p.startingPrice}</p>
                      </div>
                    </div>

                    <ProgressBar
                      label="Inventory Sold"
                      value={p.bookedUnits}
                      max={p.totalUnits}
                      valueLabel={`${p.bookedUnits} / ${p.totalUnits} units`}
                    />

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        {p.rera || "RERA Pending"}
                      </span>
                      <span>{p.possession}</span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Project" : "Add New Project"}
        placement="top-right"
        size="lg"
        footer={
          <>
            <Button variant="primary" size="sm" onClick={handleSave}>
              {editing ? "Save Changes" : "Submit"}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Project Name" required>
            <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </FormField>
          <FormField label="Location" required>
            <Input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
          </FormField>
          <FormField label="Type">
            <Select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} options={["Residential", "Commercial", "Luxury", "Plotted"]} />
          </FormField>
          <FormField label="Configuration">
            <Input value={form.config} onChange={(e) => setForm((p) => ({ ...p, config: e.target.value }))} />
          </FormField>
          <FormField label="Total Units">
            <Input type="number" value={form.totalUnits} onChange={(e) => setForm((p) => ({ ...p, totalUnits: e.target.value }))} />
          </FormField>
          <FormField label="Starting Price">
            <Input value={form.startingPrice} onChange={(e) => setForm((p) => ({ ...p, startingPrice: e.target.value }))} />
          </FormField>
          <FormField label="RERA Number">
            <Input value={form.rera} onChange={(e) => setForm((p) => ({ ...p, rera: e.target.value }))} />
          </FormField>
          <FormField label="Possession">
            <Input value={form.possession} onChange={(e) => setForm((p) => ({ ...p, possession: e.target.value }))} />
          </FormField>
        </form>
      </Drawer>
    </div>
  );
}
