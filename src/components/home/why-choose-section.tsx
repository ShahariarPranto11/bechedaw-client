"use client";

import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck2,
  LockKeyhole,
  MessageSquareHeart,
  Sparkles,
} from "lucide-react";

import { SectionHeader } from "@/components/shared/section-header";

const secondaryBenefits = [
  {
    icon: FileCheck2,
    title: "Moderated Listings",
    description:
      "Listings are reviewed by admins before going public, keeping spam and duplicates out.",
  },
  {
    icon: LockKeyhole,
    title: "Secure Payments",
    description:
      "Server-verified Stripe and SSLCommerz checkout with unique transaction IDs and receipts.",
  },
  {
    icon: MessageSquareHeart,
    title: "Community Reviews",
    description:
      "Only buyers with delivered orders can leave one honest review per order.",
  },
] as const;

export function WhyChooseSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="bg-band-luminous relative overflow-hidden border-y border-ink/[0.08] py-16 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute right-0 top-0 -z-10 h-full w-2/3 opacity-70 [mask-image:radial-gradient(ellipse_70%_70%_at_90%_15%,black,transparent)]"
        />
        <div className="container-page">
          <SectionHeader
            eyebrow="Built for Trust"
            title="Why choose Bechedaw.com?"
            description="We replaced the chaos of unverified social groups with moderation, secure payments, and smart discovery."
          />

          <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-6">
            {/* Top left: Verified Sellers */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col justify-between rounded-3xl border border-ink/[0.08] bg-surface-tinted/70 p-6 transition-all duration-300 hover:border-foreground/15 hover:bg-card hover:shadow-surface sm:p-7 md:col-span-3"
            >
              <div>
                <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-card text-brand shadow-[0_1px_2px_rgb(16_20_44/0.06)]">
                  <BadgeCheck className="size-5.5" />
                </span>
                <h3 className="mt-5 font-heading text-xl font-bold text-ink">
                  Verified Sellers
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                  Every seller account goes through admin verification with NID
                  or business document review before posting a single listing.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-success-soft px-3 py-1 text-success">
                  Admin approval required
                </span>
                <span className="rounded-full bg-ink-soft px-3 py-1 text-ink">
                  Seller trust scores
                </span>
              </div>
            </motion.article>

            {/* Top right: AI Shopping Assistant */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-ink bg-ink p-6 text-primary-foreground shadow-elevated ring-1 ring-inset ring-white/10 sm:p-7 md:col-span-3"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-brand/25 blur-3xl"
              />

              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-sm">
                    <Sparkles className="size-5" />
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/85">
                    AI Powered
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-xl font-bold text-primary-foreground">
                  AI Shopping Assistant
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-primary-foreground/75 sm:text-[0.95rem]">
                  Ask Bechedaw Assistant in plain language for real platform
                  listings by budget, condition, or city — zero hallucinated
                  inventory.
                </p>
              </div>

              <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-white/12 pt-4">
                <span className="text-xs text-primary-foreground/70">
                  &ldquo;Used iPhone under ৳30,000 in Dhaka&rdquo;
                </span>
                <Link
                  href="/listings"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-primary-foreground"
                >
                  Explore
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </motion.article>

            {/* Bottom row: 3 equal cards */}
            {secondaryBenefits.map(({ icon: Icon, title, description }, index) => (
              <motion.article
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: 0.1 + index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex h-full flex-col rounded-3xl border border-ink/[0.08] bg-surface-tinted/70 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:bg-card hover:shadow-surface md:col-span-2"
              >
                <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-ink shadow-[0_1px_2px_rgb(16_20_44/0.06)]">
                  <Icon className="size-5 text-brand" />
                </span>
                <h3 className="mt-5 font-heading text-lg font-semibold text-ink">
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
