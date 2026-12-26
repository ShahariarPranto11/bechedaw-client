import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm, LoginFormSkeleton } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Sign in to your Bechedaw.com account to buy pre-owned goods, track orders, and manage your listings.",
};

export default function LoginPage() {
  return (
    <AuthShell
      badge="Welcome Back"
      headline="Pick up right where you left off."
      subtitle="Access your saved wishlist, track orders, leave reviews, or manage your storefront listings from one place."
      title="Sign in to Bechedaw"
      description="Enter your email and password to continue, or sign in with Google."
      switchPrompt="New to Bechedaw.com?"
      switchLabel="Create an account"
      switchHref="/register"
    >
      <Suspense fallback={<LoginFormSkeleton />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
