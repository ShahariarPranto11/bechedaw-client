import Link from "next/link";
import { cn } from "cn";
import { ArrowRight, Compass, Home } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="bg-page-canvas relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="bg-paper-grain pointer-events-none fixed inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-brand-glow/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 -z-10 size-80 rounded-full bg-cool-glow/20 blur-3xl"
      />

      <div className="mb-8">
        <Logo />
      </div>

      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-elevated ring-1 ring-ink/[0.04] sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand">
          404 · Page Not Found
        </span>

        <div className="mx-auto mt-6 flex size-16 items-center justify-center rounded-2xl border border-border bg-brand-soft/60 text-brand">
          <Compass className="size-8" />
        </div>

        <h1 className="mt-6 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          We couldn&apos;t find that page.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you are looking for may have moved, been removed, or this
          listing is no longer available on Bechedaw.com.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "brand", size: "xl" }))}
          >
            <Home />
            Back to Home
          </Link>
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline", size: "xl" }),
              "group text-ink"
            )}
          >
            Browse Listings
            <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <p className="mt-7 text-xs text-muted-foreground">
          Need help?{" "}
          <Link
            href="/contact"
            className="font-semibold text-ink underline underline-offset-4 transition-colors hover:text-brand"
          >
            Contact support
          </Link>
        </p>
      </div>
    </div>
  );
}
