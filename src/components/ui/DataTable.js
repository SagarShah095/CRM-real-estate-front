"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  X,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import EmptyState from "./EmptyState";
import { TableSkeleton } from "./LoadingSkeleton";

export function RowActionMenu({ items = [] }) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
  const ref = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      const inBtn = ref.current && ref.current.contains(e.target);
      const inMenu = menuRef.current && menuRef.current.contains(e.target);
      if (!inBtn && !inMenu) setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener("mousedown", handler);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", handler);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const toggleMenu = (e) => {
    e.stopPropagation();
    if (open) {
      setOpen(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const estHeight = Math.max(44, items.length * 36 + 10);
    const spaceBelow = window.innerHeight - rect.bottom;
    const top = spaceBelow < estHeight + 12 ? Math.max(8, rect.top - estHeight - 4) : rect.bottom + 4;
    const right = Math.max(8, window.innerWidth - rect.right);
    setMenuPos({ top, right });
    setOpen(true);
  };

  return (
    <div className="relative inline-block text-left" ref={ref}>
      <button
        type="button"
        onClick={toggleMenu}
        className="h-7 w-7 rounded-md bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        aria-label="Row actions"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div
          ref={menuRef}
          style={{ top: menuPos.top, right: menuPos.right }}
          className="fixed w-44 rounded-lg bg-white border border-slate-200 shadow-2xl py-1 z-[70]"
        >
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
                    : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"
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
  title,
  subtitle,
  headerActions,
  columns,
  data = [],
  searchPlaceholder = "Search (Ctrl+Shift+F)",
  searchValue,
  onSearchChange,
  searchKeys = [],
  loading = false,
  emptyTitle = "No Data Found",
  emptyDescription = "",
  toolbarRight,
  defaultPageSize = 20,
  showColumnToggle = true,
  onRowClick,
  showSerial = true,
  showCheckbox = true,
}) {
  const [internalSearch, setInternalSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });
  const [hiddenCols, setHiddenCols] = useState({});
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState({});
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

  const renderPager = () => (
    <div className="inline-flex items-center rounded-md border border-slate-200 overflow-hidden bg-white text-xs shrink-0">
      <button
        type="button"
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        disabled={safePage <= 1}
        className="h-7 w-7 flex items-center justify-center text-slate-500 hover:bg-slate-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        aria-label="Previous page"
      >
        <ChevronsLeft className="h-3.5 w-3.5" />
      </button>
      {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
        const pageNum = i + 1;
        const active = safePage === pageNum;
        return (
          <button
            key={pageNum}
            type="button"
            onClick={() => setPage(pageNum)}
            className={`h-7 min-w-[28px] px-2 border-l border-slate-200 font-semibold cursor-pointer ${
              active
                ? "bg-blue-600 text-white"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            {pageNum}
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        disabled={safePage >= totalPages}
        className="h-7 w-7 flex items-center justify-center border-l border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        aria-label="Next page"
      >
        <ChevronsRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  const allSelected =
    paginatedRows.length > 0 &&
    paginatedRows.every((r) => selectedIds[r.id]);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs">
      {/* Optional Title + Action Header (Exact Screenshots #2, #4, #7, #12, #13) */}
      {(title || headerActions) && (
        <div className="px-4 py-3 border-b border-slate-100 rounded-t-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            {title && (
              <h2 className="text-sm font-bold text-slate-900">
                {title} ({filteredData.length})
              </h2>
            )}
            {subtitle && (
              <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {headerActions && (
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {headerActions}
            </div>
          )}
        </div>
      )}

      {/* Compact Control Strip: Pager Left | Columns + Search + PageSize Right */}
      <div className="px-4 py-2.5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-2.5 bg-white">
        {renderPager()}

        <div className="flex items-center gap-2 flex-wrap justify-start md:justify-end">
          {toolbarRight}

          {showColumnToggle && (
            <div className="relative" ref={colMenuRef}>
              <button
                type="button"
                onClick={() => setColMenuOpen((v) => !v)}
                className="h-8 inline-flex items-center gap-2 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <span>Select Columns</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {colMenuOpen && (
                <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-lg shadow-xl p-1.5 z-50 max-h-72 overflow-y-auto">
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
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <span className="truncate">{col.label}</span>
                          {isVisible && <Check className="h-3.5 w-3.5 text-blue-600 shrink-0" />}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* Compact Search with right buttons */}
          <div className="inline-flex items-center h-8 rounded-md border border-slate-200 overflow-hidden bg-white focus-within:border-blue-500">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="w-40 sm:w-48 px-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
            <span className="h-full px-2 border-l border-slate-200 flex items-center text-slate-400">
              <Search className="h-3.5 w-3.5" />
            </span>
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                className="h-full px-2 border-l border-slate-200 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Page size selector */}
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-8 px-2 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            {[10, 20, 50, 100].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Crisp Bordered Compact Table */}
      <div className="px-4 pb-3 pt-2">
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          {loading ? (
            <TableSkeleton rows={6} columns={Math.min(visibleColumns.length, 6)} />
          ) : paginatedRows.length === 0 ? (
            <EmptyState title={emptyTitle} description={emptyDescription} className="py-10" />
          ) : (
            <div className="table-scroll">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {showCheckbox && (
                      <th className="py-2.5 px-3 w-10 border-r border-slate-200/70">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={(e) => {
                            const next = {};
                            if (e.target.checked) {
                              paginatedRows.forEach((r) => {
                                next[r.id] = true;
                              });
                            }
                            setSelectedIds(next);
                          }}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </th>
                    )}
                    {showSerial && (
                      <th className="py-2.5 px-3 text-[10.5px] font-bold uppercase tracking-wider text-slate-600 w-10 border-r border-slate-200/70">
                        #
                      </th>
                    )}
                    {visibleColumns.map((col) => {
                      const isAction = col.key === "action";
                      return (
                        <th
                          key={col.key}
                          className={`py-2.5 px-3 text-[10.5px] font-bold uppercase tracking-wider text-slate-600 whitespace-nowrap border-r border-slate-200/70 last:border-r-0 ${
                            isAction
                              ? "sticky right-0 bg-slate-50 z-10 text-center w-20 shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.06)]"
                              : col.align === "right"
                              ? "text-right"
                              : ""
                          } ${col.headerClassName || ""}`}
                        >
                          {col.sortable ? (
                            <button
                              type="button"
                              onClick={() => toggleSort(col.key)}
                              className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                            >
                              <span>{col.label}</span>
                              <ArrowUpDown className="h-3 w-3 opacity-50" />
                            </button>
                          ) : (
                            col.label
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-xs">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.id || idx}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={`group transition-colors hover:bg-blue-50/40 ${
                        onRowClick ? "cursor-pointer" : ""
                      }`}
                    >
                      {showCheckbox && (
                        <td
                          className="py-2 px-3 border-r border-slate-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(selectedIds[row.id])}
                            onChange={(e) =>
                              setSelectedIds((prev) => ({
                                ...prev,
                                [row.id]: e.target.checked,
                              }))
                            }
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                      )}
                      {showSerial && (
                        <td className="py-2 px-3 text-slate-500 font-medium border-r border-slate-100">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                      )}
                      {visibleColumns.map((col) => {
                        const isAction = col.key === "action";
                        return (
                          <td
                            key={col.key}
                            className={`py-2 px-3 text-slate-700 whitespace-nowrap border-r border-slate-100 last:border-r-0 ${
                              isAction
                                ? "sticky right-0 bg-white group-hover:bg-blue-50/40 z-10 text-center shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.06)]"
                                : col.align === "right"
                                ? "text-right"
                                : ""
                            } ${col.cellClassName || ""}`}
                          >
                            {col.render ? col.render(row, idx) : row[col.key] ?? "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Summary & Pager */}
      {!loading && filteredData.length > 0 && (
        <div className="px-4 py-2.5 border-t border-slate-100 rounded-b-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          {renderPager()}
          <span>
            Showing{" "}
            <strong className="text-slate-800">
              {(safePage - 1) * pageSize + 1}
            </strong>
            –
            <strong className="text-slate-800">
              {Math.min(safePage * pageSize, filteredData.length)}
            </strong>{" "}
            of <strong className="text-slate-800">{filteredData.length}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
