import { Suspense } from "react";
import AuthPosterShell from "@/components/auth/AuthPosterShell";
import LoginPage from "@/components/auth/LoginPage";

export const metadata = {
  title: "Sign In | CRM Software",
  description: "Sign in to CRM Software Client Admin or Super Admin portal.",
};

export default function Page() {
  return (
    <AuthPosterShell>
      <Suspense fallback={<div className="text-sm text-slate-500 text-center py-8">Loading CRM Software...</div>}>
        <LoginPage />
      </Suspense>
    </AuthPosterShell>
  );
}
