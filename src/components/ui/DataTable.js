"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Columns3, MoreVertical, ArrowUpDown, Check } from "lucide-react";
import { SearchInput } from "./FormFields";
import Pagination from "./Pagination";
import EmptyState from "./EmptyState";
import { TableSkeleton } from "./LoadingSkeleton";

export function RowActionMenu({ items = [] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative inline-block text-left" ref={ref}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        aria-label="Row actions"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-40">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  item.onClick?.();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-left transition-colors cursor-pointer ${
                  item.danger
                    ? "text-rose-600 hover:bg-rose-50"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DataTable({
  columns,
  data = [],
  searchPlaceholder = "Search records...",
  searchValue,
  onSearchChange,
  searchKeys = [],
  loading = false,
  emptyTitle = "No matching records",
  emptyDescription = "Try adjusting your search or filter criteria.",
  toolbarRight,
  defaultPageSize = 10,
  showColumnToggle = true,
  onRowClick,
  showSerial = true,
}) {
  const [internalSearch, setInternalSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });
  const [hiddenCols, setHiddenCols] = useState({});
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const colMenuRef = useRef(null);

  const query = searchValue !== undefined ? searchValue : internalSearch;
  const setQuery = onSearchChange || setInternalSearch;

  useEffect(() => {
    if (!colMenuOpen) return;
    const handler = (e) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target)) {
        setColMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [colMenuOpen]);

  const filteredData = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = data;
    if (q) {
      rows = data.filter((row) => {
        const keys = searchKeys.length > 0 ? searchKeys : Object.keys(row);
        return keys.some((k) => String(row[k] ?? "").toLowerCase().includes(q));
      });
    }
    if (sortConfig.key) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortConfig.key] ?? "";
        const bv = b[sortConfig.key] ?? "";
        if (typeof av === "number" && typeof bv === "number") {
          return sortConfig.dir === "asc" ? av - bv : bv - av;
        }
        return sortConfig.dir === "asc"
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av));
      });
    }
    return rows;
  }, [data, query, searchKeys, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const visibleColumns = columns.filter((c) => !hiddenCols[c.key]);

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      dir: prev.key === key && prev.dir === "asc" ? "desc" : "asc",
    }));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <SearchInput
          value={query}
          onChange={(val) => {
            setQuery(val);
            setPage(1);
          }}
          placeholder={searchPlaceholder}
          className="w-full sm:w-72"
        />

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {toolbarRight}
          {showColumnToggle && (
            <div className="relative" ref={colMenuRef}>
              <button
                type="button"
                onClick={() => setColMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Columns3 className="h-3.5 w-3.5 text-slate-500" />
                <span>Columns</span>
              </button>
              {colMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-40 max-h-72 overflow-y-auto">
                  <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Toggle Columns
                  </p>
                  {columns
                    .filter((c) => c.key !== "action")
                    .map((col) => {
                      const isVisible = !hiddenCols[col.key];
                      return (
                        <button
                          key={col.key}
                          type="button"
                          onClick={() =>
                            setHiddenCols((prev) => ({
                              ...prev,
                              [col.key]: !prev[col.key],
                            }))
                          }
                          className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <span className="truncate">{col.label}</span>
                          {isVisible && (
                            <Check className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <TableSkeleton rows={6} columns={Math.min(visibleColumns.length, 6)} />
      ) : paginatedRows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="table-scroll">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                {showSerial && (
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500 w-12">
                    #
                  </th>
                )}
                {visibleColumns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap ${
                      col.align === "right" ? "text-right" : ""
                    } ${col.headerClassName || ""}`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                      >
                        <span>{col.label}</span>
                        <ArrowUpDown className="h-3 w-3 opacity-60" />
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedRows.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors hover:bg-blue-50/35 ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {showSerial && (
                    <td className="py-3 px-4 text-slate-400 font-medium">
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                  )}
                  {visibleColumns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-3 px-4 text-slate-700 whitespace-nowrap ${
                        col.align === "right" ? "text-right" : ""
                      } ${col.cellClassName || ""}`}
                    >
                      {col.render ? col.render(row, idx) : row[col.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!loading && filteredData.length > 0 && (
        <Pagination
          page={safePage}
          pageSize={pageSize}
          total={filteredData.length}
          onPageChange={setPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
        />
      )}
    </div>
  );
}
