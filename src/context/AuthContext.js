"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { storage } from "@/utils/storage";
import { authService } from "@/services/auth.service";
import { isTokenExpired } from "@/utils/token";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;

      // Clear any leftover demo storage keys from earlier preview builds
      try {
        localStorage.removeItem("crm_software_demo_state_v2");
        localStorage.removeItem("crm_software_demo_state_v3");
        localStorage.removeItem("buildesk_demo_crm_state_v1");
      } catch {
        // ignore
      }

      const savedToken = storage.getToken();
      const savedUser = storage.getUser();

      // Reject stale demo tokens automatically so user signs in with the real backend API
      if (
        savedToken &&
        !String(savedToken).startsWith("demo-") &&
        !isTokenExpired(savedToken) &&
        savedUser
      ) {
        setToken(savedToken);
        setUser(savedUser);
      } else {
        if (savedToken && String(savedToken).startsWith("demo-")) {
          storage.clearAuth();
        }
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
   * Real backend authentication via NEXT_PUBLIC_API_BASE_URL (/api/v1/auth/login).
   */
  const login = async ({ email, password }) => {
    setIsLoading(true);
    try {
      const result = await authService.login({ email: email.trim(), password });
      if (result.success) {
        const rawUser = result.user || {};
        const roleStr = String(result.role || rawUser.role || "")
          .toLowerCase()
          .trim()
          .replace(/_/g, "-");
        const isSuper =
          roleStr === "super-admin" ||
          roleStr === "superadmin" ||
          Boolean(rawUser.isSuperAdmin);

        const normalizedUser = {
          ...rawUser,
          role: isSuper ? "super-admin" : roleStr || "admin",
          isSuperAdmin: isSuper,
          isAdmin: isSuper || roleStr.includes("admin") || Boolean(rawUser.isAdmin),
        };

        storage.setUser(normalizedUser);
        setToken(result.token);
        setUser(normalizedUser);
        setIsLoading(false);

        return {
          success: true,
          user: normalizedUser,
          token: result.token,
          role: normalizedUser.role,
          redirectPath: isSuper ? "/super-admin/dashboard" : "/admin/dashboard",
        };
      }

      setIsLoading(false);
      return {
        success: false,
        error: result.error || "Invalid credentials or server unavailable.",
      };
    } catch (err) {
      setIsLoading(false);
      return {
        success: false,
        error: err?.message || "Unable to reach the backend API.",
      };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  const updateDemoUser = (patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      storage.setUser(next);
      return next;
    });
  };

  const value = {
    user,
    token,
    role: user?.role || "",
    isSuperAdmin: Boolean(user?.isSuperAdmin || user?.role === "super-admin"),
    isAuthenticated: Boolean(token),
    isLoading,
    login,
    logout,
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
