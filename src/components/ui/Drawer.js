"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

const WIDTHS = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
  xl: "max-w-2xl",
};

export default function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  placement = "side", // "side" | "top-right"
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isTopRight = placement === "top-right";

  return (
    <div
      className={`fixed inset-0 z-50 flex ${
        isTopRight ? "items-start justify-end" : "justify-end"
      }`}
    >
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${WIDTHS[size] || WIDTHS.md} bg-white shadow-2xl border-slate-200 flex flex-col ${
          isTopRight
            ? "h-auto max-h-[calc(100vh-16px)] rounded-bl-xl border-l border-b overflow-hidden"
            : "h-full border-l"
        }`}
        role="dialog"
        aria-modal="true"
      >
        <div
          className={`flex items-start justify-between gap-4 border-b border-slate-100 shrink-0 ${
            isTopRight ? "px-5 py-3.5" : "px-5 py-4"
          }`}
        >
          <div className="min-w-0">
            <h2
              className={`${
                isTopRight ? "text-[15px]" : "text-base"
              } font-bold text-slate-900 truncate`}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`overflow-y-auto ${
            isTopRight ? "px-5 py-4 max-h-[calc(100vh-140px)]" : "px-5 py-5 flex-1"
          }`}
        >
          {children}
        </div>

        {footer && (
          <div
            className={`border-t border-slate-100 flex items-center justify-end gap-2 shrink-0 ${
              isTopRight ? "px-5 py-3 bg-white" : "px-5 py-3.5 bg-slate-50/70"
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
