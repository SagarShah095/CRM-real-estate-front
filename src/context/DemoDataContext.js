"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  INITIAL_PROJECTS,
  INITIAL_PROPERTIES,
  INITIAL_AGENTS,
  INITIAL_CHANNEL_PARTNERS,
  INITIAL_LEADS,
  INITIAL_TASKS,
  INITIAL_SITE_VISITS,
  INITIAL_CUSTOM_EVENTS,
  INITIAL_BOOKINGS,
  INITIAL_DEALS,
  INITIAL_PAYMENTS,
  INITIAL_CAMPAIGNS,
  INITIAL_ACCOUNTS,
  INITIAL_TICKETS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_SAAS_TENANTS,
  INITIAL_SAAS_INVOICES,
  INITIAL_SAAS_TEAM,
  INITIAL_SAAS_AUDIT_LOGS,
} from "@/data/mockData";

const STORAGE_KEY = "crm_software_demo_state_v3";

const DEFAULT_STATE = {
  // Client Admin CRM Data
  projects: INITIAL_PROJECTS,
  properties: INITIAL_PROPERTIES,
  agents: INITIAL_AGENTS,
  channelPartners: INITIAL_CHANNEL_PARTNERS,
  leads: INITIAL_LEADS,
  tasks: INITIAL_TASKS,
  siteVisits: INITIAL_SITE_VISITS,
  customEvents: INITIAL_CUSTOM_EVENTS,
  bookings: INITIAL_BOOKINGS,
  deals: INITIAL_DEALS,
  payments: INITIAL_PAYMENTS,
  campaigns: INITIAL_CAMPAIGNS,
  accounts: INITIAL_ACCOUNTS,
  tickets: INITIAL_TICKETS,
  notifications: INITIAL_NOTIFICATIONS,
  announcements: INITIAL_ANNOUNCEMENTS,
  // Super Admin SaaS Management Data
  tenants: INITIAL_SAAS_TENANTS,
  invoices: INITIAL_SAAS_INVOICES,
  saasTeam: INITIAL_SAAS_TEAM,
  auditLogs: INITIAL_SAAS_AUDIT_LOGS,
};

const DemoDataContext = createContext(null);

export function DemoDataProvider({ children }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate asynchronously after mount to avoid SSR mismatch and cascading sync effect renders
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setState((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const makeId = (prefix) =>
    `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

  const upsertItem = useCallback((collection, item, prefix = "ID") => {
    setState((prev) => {
      const list = prev[collection] || [];
      if (item.id && list.some((x) => x.id === item.id)) {
        return {
          ...prev,
          [collection]: list.map((x) => (x.id === item.id ? { ...x, ...item } : x)),
        };
      }
      const newItem = { ...item, id: item.id || makeId(prefix) };
      return {
        ...prev,
        [collection]: [newItem, ...list],
      };
    });
  }, []);

  const deleteItem = useCallback((collection, id) => {
    setState((prev) => ({
      ...prev,
      [collection]: (prev[collection] || []).filter((x) => x.id !== id),
    }));
  }, []);

  const addAuditLog = useCallback((actor, action, target, severity = "Low") => {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now
      .toTimeString()
      .slice(0, 5)}`;
    setState((prev) => ({
      ...prev,
      auditLogs: [
        {
          id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
          timestamp: stamp,
          actor,
          action,
          target,
          severity,
        },
        ...(prev.auditLogs || []),
      ],
    }));
  }, []);

  const addLeadNote = useCallback((leadId, text, author = "Demo Admin") => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => {
        if (l.id !== leadId) return l;
        const stamp = Date.now();
        return {
          ...l,
          notes: [{ id: `n-${stamp}`, date: "Just now", author, text }, ...(l.notes || [])],
          timeline: [{ id: `t-${stamp}`, date: "Just now", type: "Note Added", detail: text }, ...(l.timeline || [])],
          lastFollowUp: "2026-12-23",
          untouched: false,
        };
      }),
    }));
  }, []);

  const updateLeadStage = useCallback((leadId, stage) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => {
        if (l.id !== leadId) return l;
        return {
          ...l,
          stage,
          timeline: [
            { id: `t-${Date.now()}`, date: "Just now", type: "Stage Changed", detail: `Moved from ${l.stage} → ${stage}.` },
            ...(l.timeline || []),
          ],
          lastFollowUp: "2026-12-23",
          untouched: false,
        };
      }),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = {
    ...state,
    hydrated,
    upsertItem,
    deleteItem,
    addAuditLog,
    addLeadNote,
    updateLeadStage,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoData,
  };

  return (
    <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>
  );
}

export function useDemoData() {
  const ctx = useContext(DemoDataContext);
  if (!ctx) {
    throw new Error("useDemoData must be used within a DemoDataProvider");
  }
  return ctx;
}
