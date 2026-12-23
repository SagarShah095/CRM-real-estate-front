"use client";

import { useState } from "react";
import { SlidersHorizontal, Search, RotateCcw, ChevronDown } from "lucide-react";
import Button from "./Button";
import Drawer from "./Drawer";

export default function FilterPanel({
  children,
  onSearch,
  onClear,
  title = "Filters",
  activeCount = 0,
  collapsible = true,
  defaultExpanded = false,
  extraActions,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            {/* Desktop toggle */}
            <button
              type="button"
              onClick={() => (collapsible ? setExpanded((v) => !v) : null)}
              className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
              <span>{title}</span>
              {activeCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {activeCount}
                </span>
              )}
              {collapsible && (
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                    expanded ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {/* Mobile drawer trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="sm:hidden inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{title}</span>
              {activeCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                  {activeCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onClear && (
              <Button variant="ghost" size="sm" onClick={onClear}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </Button>
            )}
            {onSearch && (
              <Button variant="primary" size="sm" onClick={onSearch}>
                <Search className="h-3.5 w-3.5" />
                <span>Apply</span>
              </Button>
            )}
            {extraActions}
          </div>
        </div>

        {/* Desktop filter grid */}
        {(!collapsible || expanded) && (
          <div className="hidden sm:block px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/40">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {children}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      <Drawer
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title={title}
        subtitle="Refine displayed records"
        footer={
          <>
            {onClear && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClear();
                  setMobileOpen(false);
                }}
              >
                Clear All
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onSearch?.();
                setMobileOpen(false);
              }}
            >
              Apply Filters
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4">{children}</div>
      </Drawer>
    </>
  );
}
