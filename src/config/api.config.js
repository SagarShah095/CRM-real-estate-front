/**
 * Application API Configuration
 * Uses NEXT_PUBLIC_API_BASE_URL from .env
 */

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://crm-real-estate-backend.onrender.com"
).replace(/\/+$/, "");

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    LOGOUT: "/api/v1/auth/logout",
    ME: "/api/v1/auth/me",
    REFRESH: "/api/v1/auth/refresh-token",
    FORGOT_PASSWORD: "/api/v1/auth/forgot-password",
    RESET_PASSWORD: "/api/v1/auth/reset-password",
    CHANGE_PASSWORD: "/api/v1/auth/change-password",
  },
  TENANTS: "/api/v1/tenants",
  ADMINS: "/api/v1/admins",
  USERS: "/api/v1/users",
  PROJECTS: "/api/v1/projects",
  TASKS: "/api/v1/tasks",
  LEADS: "/api/v1/leads",
  SITE_VISITS: "/api/v1/site-visits",
  BOOKINGS: "/api/v1/bookings",
  DASHBOARD: "/api/v1/dashboard",
  FEATURES: "/api/v1/features",
  ATTENDANCE: "/api/v1/attendance",
  INCENTIVES: "/api/v1/incentives",
};

export const API_CONFIG = {
  TIMEOUT: 30000, // 30s to handle cloud cold starts gracefully
  HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};
