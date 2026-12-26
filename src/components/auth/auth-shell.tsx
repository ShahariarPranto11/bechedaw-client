"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, BadgeCheck, CreditCard, ShieldCheck } from "lucide-react";

import { LogoMark } from "@/components/shared/logo";

interface AuthShellProps {
  badge: string;
  headline: string;
  subtitle: string;
  title: string;
  description: string;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  children: ReactNode;
}

const trustHighlights = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    description:
      "Every seller account is reviewed by admins before publishing listings.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    description:
      "Pre-owned items are checked for quality, pricing clarity, and accuracy.",
  },
  {
    icon: CreditCard,
    title: "Secure Checkout",
    description:
      "Server-verified payments and order tracking protect buyers and sellers.",
  },
];

export function AuthShell({
  badge,
  headline,
  subtitle,
  title,
  description,
  switchPrompt,
  switchLabel,
  switchHref,
  children,
}: AuthShellProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-x-clip py-3 sm:py-5 lg:py-6">
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,black,transparent)]"
      />

      <div className="container-page">
        {/* Top bar: clean hoverable logo pill + back link */}
        <div className="mx-auto mb-3 flex w-full max-w-xl items-center justify-between gap-3 sm:mb-4 lg:max-w-5xl">
          <Link
            href="/"
            title="Back to Bechedaw.com Home"
            aria-label="Bechedaw.com — Go to homepage"
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-border bg-card/90 py-1.5 pl-2 pr-3.5 shadow-surface backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:bg-card hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <LogoMark className="size-8 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />
            <span className="font-heading text-lg font-bold tracking-tight text-ink transition-colors duration-200 group-hover:text-brand sm:text-xl">
              Bechedaw
              <span className="text-brand transition-colors duration-200 group-hover:text-ink">
                .
              </span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border/80 bg-card/80 px-3 py-2 text-xs font-medium text-muted-foreground shadow-xs transition-all duration-200 hover:border-brand/40 hover:bg-card hover:text-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <ArrowLeft className="size-3.5 sm:size-4" />
            <span>
              <span className="hidden sm:inline">Back to </span>Home
            </span>
          </Link>
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto grid w-full max-w-xl grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card shadow-elevated ring-1 ring-ink/[0.04] sm:rounded-3xl lg:max-w-5xl lg:grid-cols-12"
        >
          {/* Form column — FIRST on mobile & tablet, RIGHT on desktop */}
          <div className="order-1 flex flex-col justify-center p-5 sm:p-6 lg:order-2 lg:col-span-7 lg:px-8 lg:py-6">
            <div className="mx-auto w-full max-w-lg">
              <div className="mb-4">
                <h1 className="font-heading text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {title}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {description}
                </p>
              </div>

              {children}

              <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
                {switchPrompt}{" "}
                <Link
                  href={switchHref}
                  className="font-semibold text-brand transition-colors hover:underline"
                >
                  {switchLabel}
                </Link>
              </p>
            </div>
          </div>

          {/* Brand showcase column — compact strip below form on mobile & tablet, LEFT on desktop */}
          <div className="relative order-2 flex flex-col justify-between overflow-hidden bg-ink p-5 text-white sm:p-6 lg:order-1 lg:col-span-5 lg:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full bg-white/[0.07] blur-3xl"
            />

            <div className="relative">
              <div className="hidden lg:block">
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-white/90">
                  {badge}
                </span>

                <h2 className="mt-3.5 font-heading text-2xl font-bold leading-tight tracking-tight text-white">
                  {headline}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                  {subtitle}
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-6 lg:grid-cols-1 lg:gap-3.5">
                {trustHighlights.map(
                  ({ icon: Icon, title: itemTitle, description: itemDesc }) => (
                    <li
                      key={itemTitle}
                      className="flex items-start gap-3 sm:flex-col sm:gap-2 lg:flex-row lg:gap-3"
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-glow ring-1 ring-white/10">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">
                          {itemTitle}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-white/65">
                          {itemDesc}
                        </p>
                      </div>
                    </li>
                  ),
                )}
              </ul>
            </div>

            <div className="relative mt-6 hidden border-t border-white/10 pt-4 lg:block">
              <p className="text-xs leading-relaxed text-white/65">
                Trusted community marketplace across Bangladesh for phones,
                electronics, furniture, bikes, and more.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
