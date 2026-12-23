import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { Home, LogIn, ShieldAlert } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Unauthorized Access",
  description: "You do not have permission to view this page on Bechedaw.com.",
};

export default function UnauthorizedPage() {
  return (
    <section className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-brand-glow/22 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 -z-10 size-80 rounded-full bg-cool-glow/20 blur-3xl"
      />

      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-elevated ring-1 ring-ink/[0.04] sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-3.5 py-1 text-xs font-semibold text-destructive">
          403 · Restricted Access
        </span>

        <div className="mx-auto mt-6 flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-8" />
        </div>

        <h1 className="mt-6 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          You don&apos;t have access to this page.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Bechedaw.com separates permissions for Buyers, Approved Sellers, and
          Admins. If your seller account is still pending approval, seller-only
          tools stay locked until an admin approves it.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "brand", size: "xl" }))}
          >
            <Home />
            Return to Home
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "outline", size: "xl" }),
              "text-ink"
            )}
          >
            <LogIn />
            Sign In
          </Link>
        </div>

        <p className="mt-7 text-xs text-muted-foreground">
          Want to list items?{" "}
          <Link
            href="/become-seller"
            className="font-semibold text-ink underline underline-offset-4 transition-colors hover:text-brand"
          >
            Become a verified seller
          </Link>{" "}
          or{" "}
          <Link
            href="/contact"
            className="font-semibold text-ink underline underline-offset-4 transition-colors hover:text-brand"
          >
            contact support
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
