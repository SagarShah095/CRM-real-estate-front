"use client";

import { useState } from "react";

/**
 * Pure responsive SVG Donut Chart with hover focus (pure render — no mutation)
 */
export function DonutChart({
  data = [],
  centerLabel,
  centerValue,
  size = 176,
}) {
  const [hovered, setHovered] = useState(null);
  const total = data.reduce((acc, d) => acc + (Number(d.value) || 0), 0) || 1;
  const r = 36;
  const circumference = 2 * Math.PI * r;

  const segments = data.reduce((acc, item) => {
    const prevEnd = acc.length > 0 ? acc[acc.length - 1].end : 0;
    const pct = (Number(item.value) || 0) / total;
    const dash = pct * circumference;
    acc.push({
      ...item,
      dash,
      offset: prevEnd,
      end: prevEnd + dash,
      pct: Math.round(pct * 100),
    });
    return acc;
  }, []);

  const activeItem = hovered !== null ? segments[hovered] : null;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="12"
          />
          {segments.map((seg, idx) => {
            const isHovered = hovered === idx;
            return (
              <circle
                key={seg.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? 14 : 12}
                strokeDasharray={`${seg.dash} ${circumference}`}
                strokeDashoffset={-seg.offset}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-xl font-bold text-slate-900 leading-none">
            {activeItem ? activeItem.value : centerValue ?? total}
          </span>
          <span className="text-[10px] font-medium text-slate-500 mt-1 truncate max-w-[90px]">
            {activeItem ? activeItem.label : centerLabel || "Total"}
          </span>
        </div>
      </div>

      <div className="w-full grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        {segments.map((seg, idx) => (
          <button
            key={seg.label}
            type="button"
            onMouseEnter={() => setHovered(idx)}
            onMouseLeave={() => setHovered(null)}
            className={`flex items-center justify-between gap-2 px-2 py-1 rounded-lg transition-colors text-left cursor-pointer ${
              hovered === idx ? "bg-slate-100" : "hover:bg-slate-50"
            }`}
          >
            <span className="flex items-center gap-1.5 min-w-0 text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span className="truncate">{seg.label}</span>
            </span>
            <span className="font-semibold text-slate-900 shrink-0">
              {seg.pct}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Pure responsive Bar Chart
 */
export function BarChart({
  data = [],
  height = 220,
  barColor = "#2563eb",
  secondaryColor = "#93c5fd",
  showSecondary = false,
  primaryLabel = "Primary",
  secondaryLabel = "Secondary",
}) {
  const [hovered, setHovered] = useState(null);
  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(Number(d.value) || 0, Number(d.secondary) || 0))
  );

  return (
    <div className="w-full">
      {showSecondary && (
        <div className="flex items-center gap-4 mb-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: barColor }} />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: secondaryColor }} />
            {secondaryLabel}
          </span>
        </div>
      )}
      <div
        className="flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-slate-200 relative"
        style={{ height }}
      >
        {data.map((d, idx) => {
          const pct = Math.max(4, Math.round(((Number(d.value) || 0) / maxVal) * 100));
          const secPct = showSecondary
            ? Math.max(4, Math.round(((Number(d.secondary) || 0) / maxVal) * 100))
            : 0;
          return (
            <div
              key={d.label}
              className="flex-1 h-full flex flex-col justify-end items-center relative group min-w-[28px]"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              {hovered === idx && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap z-10 shadow-md">
                  {d.value}
                  {showSecondary ? ` / ${d.secondary}` : ""}
                </div>
              )}
              <div className="w-full flex items-end justify-center gap-1 h-full">
                <div
                  className="rounded-t-md transition-all duration-300"
                  style={{
                    width: showSecondary ? "42%" : "68%",
                    maxWidth: 36,
                    height: `${pct}%`,
                    backgroundColor: hovered === idx ? "#1d4ed8" : barColor,
                  }}
                />
                {showSecondary && (
                  <div
                    className="rounded-t-md transition-all duration-300"
                    style={{
                      width: "42%",
                      maxWidth: 36,
                      height: `${secPct}%`,
                      backgroundColor: secondaryColor,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 sm:gap-3 mt-2">
        {data.map((d) => (
          <div
            key={d.label}
            className="flex-1 text-center text-[10px] sm:text-[11px] font-medium text-slate-500 truncate min-w-[28px]"
            title={d.label}
          >
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Crisp SVG Area Line Chart
 */
export function AreaLineChart({ data = [], height = 180, color = "#2563eb" }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));
  const width = 400;
  const padX = 16;
  const padY = 16;
  const stepX = data.length > 1 ? (width - padX * 2) / (data.length - 1) : 0;

  const points = data.map((d, i) => {
    const x = padX + i * stepX;
    const y = height - padY - ((Number(d.value) || 0) / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1]?.x || 0} ${
    height - padY
  } L ${padX} ${height - padY} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="crmAreaGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line
            key={g}
            x1={padX}
            x2={width - padX}
            y1={height - padY - g * (height - padY * 2)}
            y2={height - padY - g * (height - padY * 2)}
            stroke="#f1f5f9"
            strokeWidth="1"
          />
        ))}
        {points.length > 0 && <path d={areaPath} fill="url(#crmAreaGrad)" />}
        {points.length > 0 && (
          <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {points.map((p) => (
          <circle key={p.label} cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke={color} strokeWidth="2" />
        ))}
      </svg>
      <div className="flex justify-between px-2 mt-1 text-[10px] font-medium text-slate-500">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * Horizontal Progress Bar
 */
export function ProgressBar({
  label,
  value = 0,
  max = 100,
  valueLabel,
  color = "bg-blue-600",
}) {
  const pct = Math.min(100, Math.max(0, max > 0 ? Math.round((value / max) * 100) : 0));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-semibold text-slate-900">
          {valueLabel || `${pct}%`}
        </span>
      </div>
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
