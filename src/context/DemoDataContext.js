"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuthContext } from "@/context/AuthContext";
import { apiFetch } from "@/services/apiClient";
import { API_ENDPOINTS } from "@/config/api.config";
import { getLeads, createLead, updateLead, deleteLead } from "@/services/leads.service";
import { getTasks, createTask, updateTask, deleteTask } from "@/services/tasks.service";
import { getProjects, createProject, updateProject, deleteProject } from "@/services/projects.service";
import { getUsers, createUser, updateUser, deleteUser } from "@/services/adminUsers.service";
import {
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
} from "@/services/superAdmin.service";
import { SAAS_MODULES } from "@/data/mockData";

const EMPTY_STATE = {
  projects: [],
  properties: [],
  agents: [],
  channelPartners: [],
  leads: [],
  tasks: [],
  siteVisits: [],
  customEvents: [],
  bookings: [],
  deals: [],
  payments: [],
  campaigns: [],
  accounts: [],
  tickets: [],
  notifications: [],
  announcements: [],
  tenants: [],
  invoices: [],
  saasTeam: [],
  auditLogs: [],
  dashboardSummary: null,
  dashboardDaily: null,
  staffPerformance: [],
};

function extractArray(res) {
  if (!res) return null;
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.items)) return res.data.items;
  if (Array.isArray(res.data?.data)) return res.data.data;
  if (Array.isArray(res.data?.tenants)) return res.data.tenants;
  if (Array.isArray(res.data?.leads)) return res.data.leads;
  if (Array.isArray(res.data?.tasks)) return res.data.tasks;
  if (Array.isArray(res.data?.projects)) return res.data.projects;
  if (Array.isArray(res.data?.users)) return res.data.users;
  if (Array.isArray(res.items)) return res.items;
  return null;
}

function mapLead(l, idx) {
  const id = l._id || l.id || l.leadId || `LD-${idx + 1}`;
  const name =
    l.clientName ||
    `${l.firstName || ""} ${l.lastName || ""}`.trim() ||
    l.name ||
    "Lead";
  return {
    id: String(id),
    _rawId: l._id || l.id,
    name,
    mobile:
      l.contactNumber ||
      (Array.isArray(l.contactNumbers) && l.contactNumbers[0]) ||
      l.mobile ||
      "—",
    email: (Array.isArray(l.emails) && l.emails[0]) || l.email || "",
    project:
      typeof l.project === "object"
        ? l.project?.name || "—"
        : l.project || "—",
    config: l.propertyType || l.config || "—",
    budget: l.budgetRange || l.budget || "—",
    source: l.leadSource || l.source || "Direct",
    stage: l.stage || l.status || "Fresh",
    assignedTo:
      typeof l.salesAgent === "object"
        ? l.salesAgent?.name || "Unassigned"
        : l.salesAgent || l.assignedTo || "Unassigned",
    preSalesAgent:
      typeof l.preSalesAgent === "object"
        ? l.preSalesAgent?.name || "—"
        : l.preSalesAgent || "—",
    team: l.team || "—",
    channelPartner:
      typeof l.channelPartner === "object"
        ? l.channelPartner?.name || "Direct"
        : l.channelPartner || "Direct",
    city: l.city || "—",
    leadType: l.leadType || "Fresh",
    createdDate: (l.createdAt || "").slice(0, 10) || "—",
    lastFollowUp: (l.updatedAt || "").slice(0, 10) || "—",
    untouched: Boolean(l.untouched ?? !l.remark),
    notes: Array.isArray(l.notes)
      ? l.notes
      : l.remark
      ? [
          {
            id: "n-1",
            date: (l.updatedAt || "").slice(0, 10),
            author: "Note",
            text: l.remark,
          },
        ]
      : [],
    timeline: Array.isArray(l.timeline)
      ? l.timeline
      : [
          {
            id: "t-1",
            date: (l.createdAt || "").slice(0, 10),
            type: "Lead Created",
            detail: `Source: ${l.leadSource || l.source || "API"}`,
          },
        ],
  };
}

function mapTask(t, idx) {
  const due = t.dueDate || t.scheduleDate || "";
  return {
    id: String(t._id || t.id || `TSK-${idx + 1}`),
    _rawId: t._id || t.id,
    createdDate: (t.createdAt || due || "").slice(0, 10) || "—",
    leadId:
      typeof t.leadId === "object"
        ? String(t.leadId?._id || t.leadId?.id || "")
        : String(t.leadId || ""),
    leadName:
      typeof t.leadId === "object"
        ? t.leadId?.clientName || t.leadId?.name || "Lead"
        : t.leadName || "—",
    mobile:
      typeof t.leadId === "object"
        ? t.leadId?.contactNumber || "—"
        : t.mobile || "—",
    project:
      typeof t.projectId === "object"
        ? t.projectId?.name || "—"
        : t.project || "—",
    category: t.activityType || t.category || "Call",
    entityType: t.entityType || "Lead",
    leadStage: t.stage || "—",
    assignedBy:
      typeof t.createdBy === "object"
        ? t.createdBy?.name || "Admin"
        : t.assignedBy || "—",
    assignedTo:
      typeof t.assignedTo === "object"
        ? t.assignedTo?.name || "—"
        : t.assignedTo || "—",
    preSalesAgent:
      typeof t.preSalesAgentId === "object"
        ? t.preSalesAgentId?.name || "—"
        : t.preSalesAgent || "—",
    team: t.team || "—",
    scheduleDate: due ? String(due).slice(0, 10) : "—",
    scheduleTime: String(due).includes("T")
      ? String(due).slice(11, 16)
      : t.scheduleTime || "—",
    title: t.title || "Task",
    agenda: t.remark || t.agenda || "",
    remarks: t.remark || "",
    status: t.isCompleted
      ? "Completed"
      : t.status
      ? t.status.charAt(0).toUpperCase() + t.status.slice(1)
      : "Pending",
  };
}

function mapProject(p, idx) {
  return {
    id: String(p._id || p.id || `PRJ-${idx + 1}`),
    _rawId: p._id || p.id,
    name: p.name || "Project",
    location:
      typeof p.location === "object"
        ? [p.location?.city, p.location?.state].filter(Boolean).join(", ") || "—"
        : p.location || "—",
    type: p.projectType || p.type || "Residential",
    config:
      p.config ||
      (Array.isArray(p.configurations) ? p.configurations.join(", ") : "—"),
    totalUnits: Number(p.totalUnits || 0),
    availableUnits: Number(p.availableUnits ?? p.totalUnits ?? 0),
    bookedUnits: Number(p.bookedUnits || 0),
    startingPrice: p.startingPrice || "—",
    avgRate: p.avgRate || "—",
    rera: p.reraNumber || p.rera || "—",
    possession: p.expectedCompletionDate
      ? String(p.expectedCompletionDate).slice(0, 10)
      : p.possession || "—",
    status: p.status
      ? p.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : "Active",
  };
}

function mapUser(u, idx) {
  const name =
    u.name ||
    `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
    u.email ||
    "User";
  return {
    id: String(u._id || u.id || `USR-${idx + 1}`),
    _rawId: u._id || u.id,
    name,
    email: u.email || "",
    phone: u.phone || u.mobile || "—",
    role: u.role || "Agent",
    team: u.team || "—",
    status:
      u.isActive === false || String(u.status || "").toLowerCase() === "inactive"
        ? "Inactive"
        : "Active",
    avatar: name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  };
}

function mapTenant(t, idx) {
  const statusRaw = String(t.status || "active").toLowerCase();
  const status =
    statusRaw === "suspended"
      ? "Suspended"
      : statusRaw === "trial"
      ? "Trial"
      : "Active";
  return {
    id: String(t._id || t.id || t.tenantId || `TN-${idx + 1}`),
    _rawId: t._id || t.id,
    companyName: t.companyName || t.name || "Client Company",
    adminName: t.name || t.adminName || t.primaryContact?.name || "Admin",
    email: t.email || t.primaryContact?.email || "",
    phone: t.phone || t.primaryContact?.phone || "—",
    city: t.city || "—",
    plan: t.planName || t.plan || "Basic",
    status,
    seats: Number(t.maxUsers || t.seats || 0),
    usedSeats: Number(t.activeUsers || t.usedSeats || 0),
    mrr: Number(t.mrr || 0),
    leadsCount: Number(t.leadsCount || 0),
    joinedDate: (t.createdAt || "").slice(0, 10) || "—",
    lastLogin: (t.updatedAt || "").slice(0, 10) || "—",
    inactiveDays: 0,
    modules: Array.isArray(t.licensedModules) ? t.licensedModules : [...SAAS_MODULES],
  };
}

const DemoDataContext = createContext(null);

export function DemoDataProvider({ children }) {
  const { token, isSuperAdmin } = useAuthContext();
  const [state, setState] = useState(EMPTY_STATE);
  const [apiStatus, setApiStatus] = useState("idle"); // "idle" | "syncing" | "connected" | "error"
  const [apiError, setApiError] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const refreshFromApi = useCallback(async () => {
    if (!token) {
      setState(EMPTY_STATE);
      setApiStatus("idle");
      setApiError("");
      return;
    }

    setApiStatus("syncing");
    setApiError("");

    try {
      if (isSuperAdmin) {
        const res = await getAdmins({ page: 1, limit: 100 }, token);
        const tArr = extractArray(res);
        if (tArr) {
          setState((prev) => ({
            ...prev,
            tenants: tArr.map(mapTenant),
          }));
          setApiStatus("connected");
          setLastSyncedAt(new Date().toLocaleTimeString());
        } else {
          setApiStatus(res?.success === false ? "error" : "connected");
          if (res?.success === false) setApiError(res.message || "Failed to load tenants.");
        }
        return;
      }

      const [
        leadsRes,
        tasksRes,
        projRes,
        usersRes,
        svRes,
        bkRes,
        sumRes,
        dailyRes,
        staffRes,
      ] = await Promise.allSettled([
        getLeads({ page: 1, limit: 100 }, token),
        getTasks({ page: 1, pageSize: 100 }, token),
        getProjects({ page: 1, limit: 100 }, token),
        getUsers({ page: 1, limit: 100 }, token),
        apiFetch(API_ENDPOINTS.SITE_VISITS, { token }),
        apiFetch(API_ENDPOINTS.BOOKINGS, { token }),
        apiFetch(`${API_ENDPOINTS.DASHBOARD}/summary`, { token }),
        apiFetch(`${API_ENDPOINTS.DASHBOARD}/daily-count`, { token }),
        apiFetch(`${API_ENDPOINTS.DASHBOARD}/staff-performance`, { token }),
      ]);

      const leadsArr = leadsRes.status === "fulfilled" ? extractArray(leadsRes.value) : null;
      const tasksArr = tasksRes.status === "fulfilled" ? extractArray(tasksRes.value) : null;
      const projArr = projRes.status === "fulfilled" ? extractArray(projRes.value) : null;
      const usersArr = usersRes.status === "fulfilled" ? extractArray(usersRes.value) : null;
      const svArr = svRes.status === "fulfilled" ? extractArray(svRes.value) : null;
      const bkArr = bkRes.status === "fulfilled" ? extractArray(bkRes.value) : null;

      const mappedUsers = usersArr ? usersArr.map(mapUser) : [];
      const mappedCPs = mappedUsers
        .filter((u) => String(u.role || "").toLowerCase().includes("partner") || String(u.role || "").toLowerCase() === "cp")
        .map((u) => ({
          id: u.id,
          name: u.name,
          owner: u.name,
          mobile: u.phone,
          email: u.email,
          category: "Partner",
          rera: "—",
          address: "—",
          sourcingManager: "—",
          leadsSubmitted: 0,
          visitsCompleted: 0,
          bookingsDone: 0,
          status: u.status,
          joinedDate: "—",
          activities: [],
        }));

      setState((prev) => ({
        ...prev,
        leads: leadsArr ? leadsArr.map(mapLead) : prev.leads,
        tasks: tasksArr ? tasksArr.map(mapTask) : prev.tasks,
        projects: projArr ? projArr.map(mapProject) : prev.projects,
        agents: usersArr ? mappedUsers : prev.agents,
        channelPartners: usersArr ? mappedCPs : prev.channelPartners,
        siteVisits: svArr
          ? svArr.map((v, i) => ({
              id: String(v._id || v.id || `SV-${i + 1}`),
              _rawId: v._id || v.id,
              createdDate: (v.createdAt || "").slice(0, 10) || "—",
              leadId: String(v.leadId?._id || v.leadId || ""),
              leadName: v.leadId?.clientName || v.leadName || "—",
              mobile: v.leadId?.contactNumber || v.mobile || "—",
              category: v.category || "Residential",
              visitFrequency: v.visitFrequency || "First Time",
              siteVisitType: v.visitType || "First Visit",
              project: v.projectId?.name || v.project || "—",
              source: v.source || "Direct",
              leadStage: v.leadStage || "Site Visit Scheduled",
              scheduleDate: (v.scheduledAt || v.visitDate || "").slice(0, 10) || "—",
              scheduleTime: "—",
              title: v.title || "Site Visit",
              remark: v.remarks || v.remark || "",
              assignedBy: "—",
              assignedTo: v.assignedTo?.name || v.assignedTo || "—",
              preSalesAgent: "—",
              team: "—",
              channelPartner: "Direct",
              sourcingManager: "—",
              cpPresent: v.cpPresent ? "Yes" : "No",
              entityType: "Lead",
              siteVisitStatus: v.status || "Scheduled",
              status: v.status === "completed" ? "Completed" : "Upcoming",
            }))
          : prev.siteVisits,
        bookings: bkArr
          ? bkArr.map((b, i) => ({
              id: String(b._id || b.id || `BK-${i + 1}`),
              _rawId: b._id || b.id,
              bookingDate: (b.bookingDate || b.createdAt || "").slice(0, 10) || "—",
              customer: b.customerName || b.leadId?.clientName || b.customer || "—",
              mobile: b.customerPhone || b.mobile || "—",
              project: b.projectId?.name || b.project || "—",
              unitNo: b.unitNumber || b.unitNo || "—",
              config: b.configuration || b.config || "—",
              value: Number(b.totalAmount || b.value || 0),
              paid: Number(b.paidAmount || b.paid || 0),
              agent: b.salesAgent?.name || b.agent || "—",
              channelPartner: b.channelPartner || "Direct",
              status: b.status || "Confirmed",
            }))
          : prev.bookings,
        dashboardSummary:
          sumRes.status === "fulfilled" ? sumRes.value?.data || sumRes.value : null,
        dashboardDaily:
          dailyRes.status === "fulfilled" ? dailyRes.value?.data || dailyRes.value : null,
        staffPerformance:
          staffRes.status === "fulfilled" ? extractArray(staffRes.value) || [] : [],
      }));

      setApiStatus("connected");
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch (err) {
      setApiStatus("error");
      setApiError(err?.message || "Unable to connect to backend API.");
    }
  }, [token, isSuperAdmin]);

  useEffect(() => {
    queueMicrotask(() => {
      refreshFromApi();
    });
  }, [refreshFromApi]);

  const makeId = (prefix) =>
    `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

  const upsertItem = useCallback(
    async (collection, item, prefix = "ID") => {
      const existingList = state[collection] || [];
      const isUpdate = Boolean(item.id && existingList.some((x) => x.id === item.id));
      const rawId = item._rawId || item.id;

      // Real API persistence for backend-supported collections
      if (token) {
        if (collection === "leads") {
          const payload = {
            clientName: item.name,
            contactNumber: item.mobile,
            email: item.email,
            project: item.project,
            source: item.source,
            stage: item.stage,
            budgetRange: item.budget,
            propertyType: item.config,
          };
          const res = isUpdate
            ? await updateLead(rawId, payload, token)
            : await createLead(payload, token);
          if (res?.success !== false) await refreshFromApi();
          return res;
        }
        if (collection === "tasks") {
          const payload = {
            title: item.title,
            activityType: String(item.category || "call").toLowerCase().replace(/\s+/g, "_"),
            remark: item.remarks || item.agenda || "",
            dueDate: item.scheduleDate
              ? `${item.scheduleDate}T${item.scheduleTime || "11:00"}:00.000Z`
              : undefined,
            isCompleted: item.status === "Completed",
            status: String(item.status || "pending").toLowerCase(),
          };
          const res = isUpdate
            ? await updateTask(rawId, payload, token)
            : await createTask(payload, token);
          if (res?.success !== false) await refreshFromApi();
          return res;
        }
        if (collection === "projects") {
          const res = isUpdate
            ? await updateProject(rawId, item, token)
            : await createProject(item, token);
          if (res?.success !== false) await refreshFromApi();
          return res;
        }
        if (collection === "agents") {
          const res = isUpdate
            ? await updateUser(rawId, item, token)
            : await createUser(item, token);
          if (res?.success !== false) await refreshFromApi();
          return res;
        }
        if (collection === "tenants") {
          const res = isUpdate
            ? await updateAdmin(rawId, item, token)
            : await createAdmin(item, token);
          if (res?.success !== false) await refreshFromApi();
          return res;
        }
        if (collection === "siteVisits" && !isUpdate) {
          const res = await apiFetch(API_ENDPOINTS.SITE_VISITS, {
            method: "POST",
            body: item,
            token,
          });
          if (res?.success !== false) await refreshFromApi();
          return res;
        }
        if (collection === "bookings") {
          const res = isUpdate
            ? await apiFetch(`${API_ENDPOINTS.BOOKINGS}/${rawId}`, { method: "PUT", body: item, token })
            : await apiFetch(API_ENDPOINTS.BOOKINGS, { method: "POST", body: item, token });
          if (res?.success !== false) await refreshFromApi();
          return res;
        }
      }

      // Local state update for frontend-only modules (not yet in backend API)
      setState((prev) => {
        const list = prev[collection] || [];
        if (item.id && list.some((x) => x.id === item.id)) {
          return {
            ...prev,
            [collection]: list.map((x) => (x.id === item.id ? { ...x, ...item } : x)),
          };
        }
        return {
          ...prev,
          [collection]: [{ ...item, id: item.id || makeId(prefix) }, ...list],
        };
      });
      return { success: true };
    },
    [state, token, refreshFromApi]
  );

  const deleteItem = useCallback(
    async (collection, id) => {
      const target = (state[collection] || []).find((x) => x.id === id);
      const rawId = target?._rawId || id;

      setState((prev) => ({
        ...prev,
        [collection]: (prev[collection] || []).filter((x) => x.id !== id),
      }));

      if (token) {
        if (collection === "leads") await deleteLead(rawId, token);
        else if (collection === "tasks") await deleteTask(rawId, token);
        else if (collection === "projects") await deleteProject(rawId, token);
        else if (collection === "agents") await deleteUser(rawId, token);
        else if (collection === "tenants") await deleteAdmin(rawId, token);
        else if (collection === "bookings") {
          await apiFetch(`${API_ENDPOINTS.BOOKINGS}/${rawId}`, {
            method: "DELETE",
            token,
          });
        }
      }
    },
    [state, token]
  );

  const addAuditLog = useCallback((actor, action, target, severity = "Low") => {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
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

  const addLeadNote = useCallback((leadId, text, author = "Admin") => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => {
        if (l.id !== leadId) return l;
        const stamp = Date.now();
        return {
          ...l,
          notes: [{ id: `n-${stamp}`, date: "Just now", author, text }, ...(l.notes || [])],
          timeline: [
            { id: `t-${stamp}`, date: "Just now", type: "Note Added", detail: text },
            ...(l.timeline || []),
          ],
          untouched: false,
        };
      }),
    }));
  }, []);

  const updateLeadStage = useCallback(
    async (leadId, stage) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) =>
          l.id === leadId ? { ...l, stage, untouched: false } : l
        ),
      }));
      if (token) {
        const target = state.leads.find((l) => l.id === leadId);
        await updateLead(target?._rawId || leadId, { stage }, token);
      }
    },
    [state.leads, token]
  );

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
    setState(EMPTY_STATE);
    refreshFromApi();
  }, [refreshFromApi]);

  const value = {
    ...state,
    hydrated: true,
    apiStatus,
    apiError,
    lastSyncedAt,
    refreshFromApi,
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
