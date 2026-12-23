"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { storage } from "@/utils/storage";
import { authService } from "@/services/auth.service";

const AuthContext = createContext(null);

const DEMO_CLIENT_USER = {
  id: "USR-CLIENT-01",
  name: "Aarav Mehta",
  email: "admin@crmsoftware.demo",
  role: "admin",
  designation: "Client Admin",
  company: "Skyline Developers LLP",
  isAdmin: true,
  isSuperAdmin: false,
  demoMode: true,
};

const DEMO_SUPER_ADMIN_USER = {
  id: "USR-SUPER-01",
  name: "Vikram Rathore",
  email: "superadmin@crmsoftware.demo",
  role: "super-admin",
  designation: "Super Admin",
  company: "CRM Software HQ",
  isAdmin: true,
  isSuperAdmin: true,
  demoMode: true,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const savedToken = storage.getToken();
      const savedUser = storage.getUser();
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(savedUser);
      } else {
        setUser(null);
        setToken(null);
      }
      setIsLoading(false);
    });

    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener("auth:expired", handleAuthExpired);
    return () => {
      active = false;
      window.removeEventListener("auth:expired", handleAuthExpired);
    };
  }, []);

  /**
   * Frontend-only simulated sign-in supporting both Client Admin & Super Admin portals.
   */
  const login = async ({ email, password, portal = "client", rememberMe = true }) => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 550));

    const identifier = String(email || "").trim();
    const pwd = String(password || "");

    if (!identifier || !pwd) {
      setIsLoading(false);
      return {
        success: false,
        error: "Please enter both email/username and password.",
      };
    }

    if (pwd.length < 4) {
      setIsLoading(false);
      return {
        success: false,
        error: "Password must be at least 4 characters (demo validation).",
      };
    }

    const isSuper = portal === "super-admin" || identifier.toLowerCase().includes("superadmin");
    const base = isSuper ? DEMO_SUPER_ADMIN_USER : DEMO_CLIENT_USER;

    const displayName = identifier.includes("@")
      ? identifier
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : identifier;

    const isDefaultEmail =
      identifier.toLowerCase() === "admin@crmsoftware.demo" ||
      identifier.toLowerCase() === "superadmin@crmsoftware.demo";

    const demoUser = {
      ...base,
      name: isDefaultEmail ? base.name : displayName,
      email: identifier.includes("@") ? identifier : `${identifier}@crmsoftware.demo`,
      rememberMe,
    };
    const demoToken = `demo-crm-token-${isSuper ? "sa" : "cl"}-${Date.now()}`;

    storage.setToken(demoToken);
    storage.setUser(demoUser);
    setToken(demoToken);
    setUser(demoUser);
    setIsLoading(false);

    return {
      success: true,
      user: demoUser,
      token: demoToken,
      role: demoUser.role,
      redirectPath: isSuper ? "/super-admin/dashboard" : "/admin/dashboard",
    };
  };

  /**
   * Instant frontend demo portal switch (e.g., Super Admin viewing Client Admin CRM)
   */
  const switchDemoPortal = (target = "client", companyName) => {
    const isSuper = target === "super-admin";
    const base = isSuper ? DEMO_SUPER_ADMIN_USER : DEMO_CLIENT_USER;
    const nextUser = {
      ...base,
      company: companyName || base.company,
    };
    const demoToken = `demo-crm-token-${isSuper ? "sa" : "cl"}-${Date.now()}`;
    storage.setToken(demoToken);
    storage.setUser(nextUser);
    setToken(demoToken);
    setUser(nextUser);
    return isSuper ? "/super-admin/dashboard" : "/admin/dashboard";
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  const updateDemoUser = (patch) => {
    setUser((prev) => {
      const next = { ...(prev || DEMO_CLIENT_USER), ...patch };
      storage.setUser(next);
      return next;
    });
  };

  const value = {
    user,
    token,
    role: user?.role || "admin",
    isSuperAdmin: Boolean(user?.isSuperAdmin || user?.role === "super-admin"),
    isAuthenticated: Boolean(token),
    isLoading,
    login,
    logout,
    switchDemoPortal,
    updateDemoUser,
    authService,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}
