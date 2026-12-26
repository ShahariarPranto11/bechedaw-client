import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import {
  RegisterForm,
  RegisterFormSkeleton,
} from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Join Bechedaw.com as a buyer or seller to trade pre-owned goods securely across Bangladesh.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      badge="Join the Community"
      headline="Buy smarter. Sell faster. Trade safely."
      subtitle="Create a free account to discover verified pre-owned deals or apply as a seller to reach buyers nationwide."
      title="Create your account"
      description="Choose whether you want to buy or sell, then fill in your details below."
      switchPrompt="Already have an account?"
      switchLabel="Sign in"
      switchHref="/login"
    >
      <Suspense fallback={<RegisterFormSkeleton />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
