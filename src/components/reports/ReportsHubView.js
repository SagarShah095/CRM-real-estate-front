"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { REPORT_DEFINITIONS } from "@/data/mockData";
import { PageHeader, Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/FormFields";
import { BarChart3, ArrowRight } from "lucide-react";

export default function ReportsHubView() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REPORT_DEFINITIONS;
    return REPORT_DEFINITIONS.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.group.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [query]);

  const groups = [...new Set(filtered.map((r) => r.group))];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="15 real estate analytics reports with filters, charts, tables, and CSV export."
        badge="15 Reports"
        actions={
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Find a report..."
            className="w-64"
          />
        }
      />

      {groups.map((group) => (
        <section key={group} className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {group}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered
              .filter((r) => r.group === group)
              .map((rep) => (
                <Link key={rep.slug} href={`/admin/reports/${rep.slug}`}>
                  <Card className="p-5 h-full flex flex-col justify-between gap-4 hover:border-blue-300 hover:shadow-card-hover transition-all group">
                    <div className="space-y-2.5">
                      <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <BarChart3 className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                        {rep.title}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {rep.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                      Open Report
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </Card>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
