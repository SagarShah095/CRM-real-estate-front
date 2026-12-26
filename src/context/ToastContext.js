"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = "info", duration = 3500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = {
    success: (message, title = "Success") =>
      addToast({ title, message, type: "success" }),
    error: (message, title = "Error") =>
      addToast({ title, message, type: "error", duration: 4500 }),
    warning: (message, title = "Notice") =>
      addToast({ title, message, type: "warning" }),
    info: (message, title = "Info") =>
      addToast({ title, message, type: "info" }),
  };

  const styles = {
    success: {
      wrap: "bg-white border-emerald-200 text-slate-800",
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />,
      bar: "bg-emerald-500",
    },
    error: {
      wrap: "bg-white border-rose-200 text-slate-800",
      icon: <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />,
      bar: "bg-rose-500",
    },
    warning: {
      wrap: "bg-white border-amber-200 text-slate-800",
      icon: <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />,
      bar: "bg-amber-500",
    },
    info: {
      wrap: "bg-white border-blue-200 text-slate-800",
      icon: <Info className="h-5 w-5 text-blue-600 shrink-0" />,
      bar: "bg-blue-600",
    },
  };

  return (
    <ToastContext.Provider value={{ toast, addToast, removeToast }}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const s = styles[t.type] || styles.info;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-lg p-3.5 pr-9 flex items-start gap-3 transition-all ${s.wrap}`}
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${s.bar}`} />
              {s.icon}
              <div className="min-w-0 flex-1">
                {t.title && (
                  <p className="text-xs font-bold text-slate-900">{t.title}</p>
                )}
                {t.message && (
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {t.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="absolute right-2.5 top-2.5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
