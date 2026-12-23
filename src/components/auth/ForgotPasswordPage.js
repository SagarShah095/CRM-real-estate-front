"use client";

import { useState } from "react";
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Send,
} from "lucide-react";

export default function ForgotPasswordPage({
  onSwitchToLogin,
  onSwitchToReset,
}) {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);
    setIsSubmitted(true);
  };

  return (
    <div className="w-full space-y-6">
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-3">
          <div className="lg:hidden">
            <BrandLogo subtitle="Password Recovery" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Forgot Password?
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Enter your registered email to receive recovery instructions
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@CRM Software.demo"
                  disabled={isLoading}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-CRM Software transition-all flex items-center justify-center gap-2 disabled:opacity-65 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>Send Recovery Link</span>
                  <Send className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-400">
              Simulated frontend-only recovery — no email is sent to a server.
            </p>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2">
              <div className="h-11 w-11 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-sm font-bold text-emerald-900">
                Recovery link simulated
              </h2>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Instructions prepared for <strong>{email}</strong>. This is a
                frontend-only preview — proceed below to test password reset.
              </p>
            </div>

            {onSwitchToReset ? (
              <button
                type="button"
                onClick={onSwitchToReset}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-CRM Software transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Reset Password</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/reset-password"
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-CRM Software transition-all flex items-center justify-center gap-2"
              >
                <span>Proceed to Reset Password</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 text-center">
          {onSwitchToLogin ? (
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
          )}
        </div>
    </div>
  );
}
