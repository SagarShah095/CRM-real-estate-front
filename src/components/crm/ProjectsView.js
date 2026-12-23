"use client";

import { useState } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { PageHeader, Card, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { ProgressBar } from "@/components/ui/Charts";
import { Building2, MapPin, CheckCircle2, Layers, Plus, ShieldCheck } from "lucide-react";

export default function ProjectsView() {
  const { toast } = useToast();
  const { projects, upsertItem } = useDemoData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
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
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.location.trim()) {
      toast.error("Project name and location are required.");
      return;
    }
    upsertItem(
      "projects",
      {
        ...form,
        totalUnits: Number(form.totalUnits) || 100,
        availableUnits: Number(form.totalUnits) || 100,
        bookedUnits: 0,
      },
      "PRJ"
    );
    toast.success("Project added to demo portfolio.");
    setOpen(false);
  };

  const totalUnits = projects.reduce((a, p) => a + (p.totalUnits || 0), 0);
  const available = projects.reduce((a, p) => a + (p.availableUnits || 0), 0);
  const booked = projects.reduce((a, p) => a + (p.bookedUnits || 0), 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        subtitle="Manage active residential, commercial, and luxury developments."
        actions={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Add Project</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Total Projects" value={projects.length} icon={Building2} accent="blue" />
        <KpiCard label="Total Units" value={totalUnits} icon={Layers} accent="indigo" />
        <KpiCard label="Available Units" value={available} icon={MapPin} accent="sky" />
        <KpiCard label="Booked Units" value={booked} icon={CheckCircle2} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map((p) => (
          <Card key={p.id} className="p-5 space-y-4 hover:border-blue-300 transition-colors">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  {p.type}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{p.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {p.location}
                </p>
              </div>
              <StatusBadge label={p.status} dot />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-slate-500 text-[11px]">Configuration</p>
                <p className="font-semibold text-slate-900 mt-0.5">{p.config}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-slate-500 text-[11px]">Starting From</p>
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
              <span>Possession: {p.possession}</span>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Add New Project"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>Create Project</Button>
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
      </Modal>
    </div>
  );
}
