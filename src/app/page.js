"use client";

import { useState, Suspense } from "react";
import AuthPosterShell from "@/components/auth/AuthPosterShell";
import LoginPage from "@/components/auth/LoginPage";
import ForgotPasswordPage from "@/components/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/components/auth/ResetPasswordPage";

export default function Home() {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <AuthPosterShell>
      {activeTab === "login" && (
        <Suspense fallback={<div className="text-sm text-slate-500 py-10 text-center">Loading CRM Software...</div>}>
          <LoginPage onSwitchToForgot={() => setActiveTab("forgot")} />
        </Suspense>
      )}
      {activeTab === "forgot" && (
        <ForgotPasswordPage
          onSwitchToLogin={() => setActiveTab("login")}
          onSwitchToReset={() => setActiveTab("reset")}
        />
      )}
      {activeTab === "reset" && (
        <Suspense fallback={<div className="text-sm text-slate-500 py-10 text-center">Loading...</div>}>
          <ResetPasswordPage onSwitchToLogin={() => setActiveTab("login")} />
        </Suspense>
      )}
    </AuthPosterShell>
  );
}
