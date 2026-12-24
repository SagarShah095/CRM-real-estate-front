"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { downloadCSV } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { Home, CheckCircle2, Clock, Building2, Pencil } from "lucide-react";

function PropertyKpiBox({ label, value, icon: Icon, iconTone, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl border px-4 py-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
        active
          ? "border-blue-500 ring-2 ring-blue-500/15 shadow-sm"
          : "border-slate-200/90 hover:border-blue-300 shadow-2xs"
      }`}
    >
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-900 leading-none mt-1.5">{value}</p>
      </div>
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
        <Icon className="h-[18px] w-[18px]" />
      </div>
    </button>
  );
}

const EMPTY_FORM = {
  unitNo: "",
  project: "",
  tower: "Tower A",
  config: "2 BHK",
  area: "1,120 sq.ft",
  floor: 5,
  facing: "East",
  price: "₹95 L",
  status: "Available",
};

export default function PropertyView() {
  const { toast } = useToast();
  const { properties, projects, upsertItem } = useDemoData();
  const [statusFilter, setStatusFilter] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(
    () => (statusFilter ? properties.filter((p) => p.status === statusFilter) : properties),
    [properties, statusFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, project: projects[0]?.name || "" });
    setDrawerOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ ...EMPTY_FORM, ...row });
    setDrawerOpen(true);
  };

  const columns = [
    { key: "unitNo", label: "Unit No.", sortable: true, render: (r) => <span className="font-semibold text-blue-600">{r.unitNo}</span> },
    { key: "project", label: "Project", sortable: true },
    { key: "tower", label: "Tower" },
    { key: "config", label: "Config" },
    { key: "area", label: "Area" },
    { key: "floor", label: "Floor", sortable: true },
    { key: "facing", label: "Facing" },
    { key: "price", label: "Price", render: (r) => <span className="font-semibold text-slate-900">{r.price}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      render: (r) => (
        <RowActionMenu
          items={[{ label: "Edit Unit", icon: Pencil, onClick: () => openEdit(r) }]}
        />
      ),
    },
  ];

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.unitNo.trim()) {
      toast.error("Unit number is required.");
      return;
    }
    const res = await upsertItem(
      "properties",
      { ...(editing || {}), ...form, floor: Number(form.floor) || 1 },
      "UNT"
    );
    if (res?.success === false) {
      toast.error(res.message || "Failed to save unit.");
      return;
    }
    toast.success(editing ? "Property unit updated." : "Property unit added.");
    setDrawerOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <PropertyKpiBox label="Total Units" value={properties.length} icon={Building2} iconTone="bg-blue-50 text-blue-600" active={statusFilter === ""} onClick={() => setStatusFilter("")} />
        <PropertyKpiBox label="Available" value={properties.filter((p) => p.status === "Available").length} icon={Home} iconTone="bg-emerald-50 text-emerald-600" active={statusFilter === "Available"} onClick={() => setStatusFilter("Available")} />
        <PropertyKpiBox label="On Hold" value={properties.filter((p) => p.status === "Hold").length} icon={Clock} iconTone="bg-amber-50 text-amber-600" active={statusFilter === "Hold"} onClick={() => setStatusFilter("Hold")} />
        <PropertyKpiBox label="Booked" value={properties.filter((p) => p.status === "Booked").length} icon={CheckCircle2} iconTone="bg-indigo-50 text-indigo-600" active={statusFilter === "Booked"} onClick={() => setStatusFilter("Booked")} />
      </div>

      <DataTable
        title="Properties"
        subtitle="Browse available, held, and booked units across all towers."
        columns={columns}
        data={filtered}
        searchKeys={["unitNo", "project", "tower", "config", "status"]}
        headerActions={
          <>
            <Select
              placeholder="All Statuses"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={["Available", "Hold", "Booked"]}
              className="w-36 !py-1.5"
            />
            <Button variant="primary" size="sm" onClick={openCreate}>
              Add Unit
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                downloadCSV("crm-software-properties.csv", filtered);
                toast.success("Properties exported.");
              }}
            >
              Export
            </Button>
          </>
        }
      />

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Property Unit" : "Add Property Unit"}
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
      </Drawer>
    </div>
  );
}
