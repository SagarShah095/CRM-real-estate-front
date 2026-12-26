"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { Home, CheckCircle2, Clock, Building2, Plus } from "lucide-react";

export default function PropertyView() {
  const { toast } = useToast();
  const { properties, projects, upsertItem } = useDemoData();
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    unitNo: "",
    project: projects[0]?.name || "",
    tower: "Tower A",
    config: "2 BHK",
    area: "1,120 sq.ft",
    floor: 5,
    facing: "East",
    price: "₹95 L",
    status: "Available",
  });

  const filtered = useMemo(
    () => (statusFilter ? properties.filter((p) => p.status === statusFilter) : properties),
    [properties, statusFilter]
  );

  const columns = [
    { key: "unitNo", label: "Unit No.", sortable: true, render: (r) => <span className="font-bold text-slate-900">{r.unitNo}</span> },
    { key: "project", label: "Project", sortable: true },
    { key: "tower", label: "Tower" },
    { key: "config", label: "Config" },
    { key: "area", label: "Area" },
    { key: "floor", label: "Floor", sortable: true },
    { key: "facing", label: "Facing" },
    { key: "price", label: "Price", render: (r) => <span className="font-semibold text-slate-900">{r.price}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.unitNo.trim()) {
      toast.error("Unit number is required.");
      return;
    }
    upsertItem("properties", { ...form, floor: Number(form.floor) || 1 }, "UNT");
    toast.success("Unit added to demo inventory.");
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Property Inventory"
        subtitle="Browse available, held, and booked units across all towers."
        actions={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Add Unit</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Total Units" value={properties.length} icon={Building2} accent="blue" onClick={() => setStatusFilter("")} />
        <KpiCard label="Available" value={properties.filter((p) => p.status === "Available").length} icon={Home} accent="emerald" onClick={() => setStatusFilter("Available")} />
        <KpiCard label="On Hold" value={properties.filter((p) => p.status === "Hold").length} icon={Clock} accent="amber" onClick={() => setStatusFilter("Hold")} />
        <KpiCard label="Booked" value={properties.filter((p) => p.status === "Booked").length} icon={CheckCircle2} accent="indigo" onClick={() => setStatusFilter("Booked")} />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search unit, project, tower, config..."
        toolbarRight={
          <Select
            placeholder="All Statuses"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={["Available", "Hold", "Booked"]}
            className="w-36"
          />
        }
      />

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Add Property Unit"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>Save Unit</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Unit Number" required>
            <Input placeholder="e.g. A-1504" value={form.unitNo} onChange={(e) => setForm((p) => ({ ...p, unitNo: e.target.value }))} />
          </FormField>
          <FormField label="Project">
            <Select value={form.project} onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))} options={projects.map((p) => p.name)} />
          </FormField>
          <FormField label="Tower">
            <Input value={form.tower} onChange={(e) => setForm((p) => ({ ...p, tower: e.target.value }))} />
          </FormField>
          <FormField label="Config">
            <Select value={form.config} onChange={(e) => setForm((p) => ({ ...p, config: e.target.value }))} options={["1 BHK", "2 BHK", "3 BHK", "4 BHK", "Office Suite"]} />
          </FormField>
          <FormField label="Area">
            <Input value={form.area} onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))} />
          </FormField>
          <FormField label="Price">
            <Input value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
          </FormField>
          <FormField label="Floor">
            <Input type="number" value={form.floor} onChange={(e) => setForm((p) => ({ ...p, floor: e.target.value }))} />
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={["Available", "Hold", "Booked"]} />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
