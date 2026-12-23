"use client";

import { MotionConfig, motion } from "motion/react";
import { SearchCheck, ShieldCheck, Star, UserPlus } from "lucide-react";

import { SectionHeader } from "@/components/shared/section-header";

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Register as a Buyer for instant access or apply to become an admin-verified Seller.",
    icon: UserPlus,
  },
  {
    number: "02",
    title: "List or browse products",
    description:
      "Sellers publish moderated listings; buyers filter by category, price, condition & city.",
    icon: SearchCheck,
  },
  {
    number: "03",
    title: "Complete a secure transaction",
    description:
      "Pay safely online via Stripe or SSLCommerz with server-verified order tracking.",
    icon: ShieldCheck,
  },
  {
    number: "04",
    title: "Receive & leave a review",
    description:
      "Confirm delivery in your dashboard and rate the seller to grow community trust.",
    icon: Star,
  },
] as const;

export function HowItWorksSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-[680px] -translate-x-1/2 rounded-full bg-brand-glow/18 blur-3xl"
        />
        <div className="container-page">
          <SectionHeader
            align="center"
            eyebrow="Simple & Transparent"
            title="How Bechedaw.com works"
            description="From listing an item to verified payment and community review — four straightforward steps."
          />

          <div className="relative mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
            {/* Subtle horizontal connector line on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-11 hidden h-px bg-border lg:block"
            />

            {steps.map(({ number, title, description, icon: Icon }, index) => (
              <motion.article
                key={number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-surface ring-1 ring-ink/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-elevated"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="relative z-10 flex size-11 items-center justify-center rounded-xl border border-border bg-background text-brand shadow-[0_1px_2px_rgb(18_22_48/0.04)] transition-colors group-hover:border-brand/30 group-hover:bg-brand-soft/60">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-wider text-muted-foreground/80">
                    STEP {number}
                  </span>
                </div>

                <h3 className="mt-5 font-heading text-lg font-semibold leading-snug text-ink">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
