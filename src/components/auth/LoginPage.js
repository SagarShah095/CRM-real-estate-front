"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { storage } from "@/utils/storage";
import { isTokenExpired } from "@/utils/token";
import BrandLogo from "@/components/ui/BrandLogo";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Check,
  ShieldCheck,
  Building2,
} from "lucide-react";

export default function LoginPage({ onSwitchToForgot }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const redirectParam = searchParams?.get("redirect");
  const isExpired = searchParams?.get("expired") === "true";
  const initialPortal =
    searchParams?.get("portal") === "super-admin" ? "super-admin" : "client";

  const [portal, setPortal] = useState(initialPortal);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedToken = storage.getToken();
    const savedUser = storage.getUser();
    if (
      savedToken &&
      !String(savedToken).startsWith("demo-") &&
      !isTokenExpired(savedToken) &&
      savedUser
    ) {
      const isSA = savedUser?.isSuperAdmin || savedUser?.role === "super-admin";
      const dest =
        redirectParam &&
        redirectParam.startsWith("/") &&
        !redirectParam.includes("/login")
          ? redirectParam
          : isSA
          ? "/super-admin/dashboard"
          : "/admin/dashboard";
      router.replace(dest);
    }
  }, [router, redirectParam]);

  const validate = () => {
    const errs = {};
    const trimmed = email.trim();
    if (!trimmed) errs.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
      errs.email = "Enter a valid email address.";
    if (!password) errs.password = "Password is required.";
    else if (password.length < 6)
      errs.password = "Password must be at least 6 characters.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!validate()) {
      setErrorMessage("Please fix the highlighted fields to continue.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await login({ email, password });
      if (result.success) {
        const dest =
          redirectParam &&
          redirectParam.startsWith("/") &&
          !redirectParam.includes("/login")
            ? redirectParam
            : result.redirectPath;
        setSuccessMessage("Signed in successfully! Redirecting...");
        setTimeout(() => router.push(dest), 400);
      } else {
        setErrorMessage(result.error || "Invalid email or password.");
      }
    } catch {
      setErrorMessage("Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="lg:hidden flex justify-center">
        <BrandLogo subtitle="Real Estate SaaS Platform" />
      </div>

      <div className="text-center lg:text-left">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          {portal === "super-admin" ? "Super Admin Login" : "Welcome back"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {portal === "super-admin"
            ? "Manage client companies, licenses, billing & support"
            : "Sign in to access your real estate CRM workspace"}
        </p>
      </div>

      {/* Portal Label Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
        <button
          type="button"
          onClick={() => {
            setPortal("client");
            setErrorMessage("");
          }}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            portal === "client"
              ? "bg-white text-blue-700 shadow-xs border border-slate-200/70"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          <span>Client Admin</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPortal("super-admin");
            setErrorMessage("");
          }}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            portal === "super-admin"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Super Admin</span>
        </button>
      </div>

      {isExpired && !errorMessage && !successMessage && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <span>Your session expired. Please sign in again.</span>
        </div>
      )}

      {successMessage && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleLogin} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
              }}
              placeholder="name@company.com"
              disabled={isLoading}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-slate-900 placeholder-slate-400 bg-white focus:outline-none focus:ring-2 transition-all disabled:bg-slate-50 ${
                fieldErrors.email
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                  : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/15"
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="text-[11px] font-medium text-rose-600 mt-1">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700"
            >
              Password
            </label>
            {onSwitchToForgot ? (
              <button
                type="button"
                onClick={onSwitchToForgot}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            ) : (
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Forgot Password?
              </Link>
            )}
          </div>
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
              }}
              placeholder="Enter your password"
              disabled={isLoading}
              className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm text-slate-900 placeholder-slate-400 bg-white focus:outline-none focus:ring-2 transition-all disabled:bg-slate-50 ${
                fieldErrors.password
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                  : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/15"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-600 cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="text-[11px] font-medium text-rose-600 mt-1">{fieldErrors.password}</p>
          )}
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <span className="relative flex items-center">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="peer sr-only"
            />
            <span className="h-4 w-4 rounded border border-slate-300 bg-white peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-colors flex items-center justify-center">
              {rememberMe && <Check className="h-3 w-3 text-white stroke-[3]" />}
            </span>
          </span>
          <span className="text-xs font-medium text-slate-600">Remember me</span>
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-buildesk transition-all flex items-center justify-center gap-2 disabled:opacity-65 cursor-pointer"
        >
          {isLoading ? (
            <>
              <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="text-center lg:text-left text-[11px] text-slate-400">
        © {new Date().getFullYear()} CRM Software · Real Estate SaaS Platform
      </p>
    </div>
  );
}
