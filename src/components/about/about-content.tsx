"use client";

import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { cn } from "cn";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Leaf,
  LockKeyhole,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  XCircle,
} from "lucide-react";

import { SectionHeader } from "@/components/shared/section-header";
import { buttonVariants } from "@/components/ui/button";

const platformStats = [
  { value: "3 Roles", label: "Buyers, Sellers & Admins" },
  { value: "100%", label: "Moderated Listings" },
  { value: "2 Gateways", label: "Stripe & SSLCommerz" },
  { value: "AI Guided", label: "Real-Inventory Search" },
] as const;

const informalProblems = [
  "No seller verification — impossible to confirm legitimacy or identity.",
  "Unstructured chat feeds with no price, condition, or city filtering.",
  "Risky cash handoffs or manual transfers with zero payment proof.",
  "No review accountability or admin oversight against repeat scams.",
] as const;

const bechedawStandards = [
  "Admin-approved sellers verified with NID or business documents.",
  "Backend MongoDB search, filters, sorting, and clean category structure.",
  "Server-verified Stripe & SSLCommerz payments with unique transaction IDs.",
  "One honest review per delivered order with full admin moderation.",
] as const;

const stakeholders = [
  {
    role: "Buyers (User)",
    icon: ShoppingBag,
    description:
      "Instant access on registration to explore pre-owned goods safely and track every purchase from checkout to review.",
    points: [
      "Filter by category, price, condition & location",
      "Save favorites to your wishlist & track orders",
      "Mark shipped orders delivered & leave one review",
      "Apply to become a verified seller anytime",
    ],
  },
  {
    role: "Verified Sellers (Seller)",
    icon: Store,
    description:
      "Built for trusted community sellers who want structured inventory, clear moderation, and reliable sales analytics.",
    points: [
      "Admin approval unlocks listing creation & dashboard",
      "Submit product listings with images, condition & price",
      "Manage orders, mark shipments & track sales revenue",
      "Also shop on the marketplace as a buyer",
    ],
  },
  {
    role: "Platform Admins (Admin)",
    icon: ShieldCheck,
    description:
      "End-to-end oversight keeps the marketplace free from spam, fraud, and broken transactions across every workflow.",
    points: [
      "Approve or reject seller applications & accounts",
      "Moderate pending listings & feature top picks",
      "Manage categories, orders, refunds & transactions",
      "Monitor platform-wide MongoDB aggregation analytics",
    ],
  },
] as const;

const coreValues = [
  {
    icon: BadgeCheck,
    title: "Verification First",
    description:
      "Sellers and listings pass human admin review before appearing publicly on the marketplace.",
  },
  {
    icon: LockKeyhole,
    title: "Server-Authoritative Pricing",
    description:
      "Final order amounts are always fetched from the database — never trusted from client payloads.",
  },
  {
    icon: Leaf,
    title: "Circular Sustainability",
    description:
      "Extending the life of quality electronics, furniture, and apparel reduces waste and saves money.",
  },
  {
    icon: Sparkles,
    title: "Honest AI Discovery",
    description:
      "Bechedaw Assistant only recommends real platform listings and never invents prices or availability.",
  },
] as const;

export function AboutContent() {
  return (
    <MotionConfig reducedMotion="user">
      {/* --------------------------- Hero / Mission ------------------------- */}
      <section className="relative isolate overflow-hidden pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <div
          aria-hidden="true"
          className="bg-architectural-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 -z-10 size-[440px] rounded-full bg-brand-glow/28 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 -z-10 size-[360px] rounded-full bg-cool-glow/22 blur-3xl"
        />

        <div className="container-page">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-ink shadow-surface">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-success"
              />
              About Bechedaw.com
            </span>

            <h1 className="mt-6 font-heading text-3xl font-bold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.5rem]">
              Rebuilding trust in{" "}
              <span className="text-brand">community resale</span>.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bechedaw.com replaces fragmented social media buy-and-sell groups
              with a centralized, verified, and searchable marketplace — giving
              second-hand goods a safer second life across Bangladesh.
            </p>
          </motion.div>

          {/* 4 highlight stat cards */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:mt-14 lg:grid-cols-4">
            {platformStats.map(({ value, label }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.08 + index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex h-full flex-col justify-center rounded-2xl border border-border bg-card p-5 text-center shadow-surface ring-1 ring-ink/[0.04] sm:p-6"
              >
                <p className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {value}
                </p>
                <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                  {label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------- Problem vs Standard ------------------------ */}
      <section className="bg-band-luminous relative overflow-hidden border-y border-ink/[0.08] py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute right-0 top-0 -z-10 h-full w-2/3 opacity-60 [mask-image:radial-gradient(ellipse_70%_70%_at_90%_15%,black,transparent)]"
        />

        <div className="container-page">
          <SectionHeader
            eyebrow="Why We Built This"
            title="A structured alternative to social media groups"
            description="Buying and selling pre-owned goods shouldn't feel like guesswork. Here is how Bechedaw.com raises the bar."
          />

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Informal groups card */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col rounded-3xl border border-ink/[0.08] bg-surface-tinted/75 p-6 sm:p-8"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                The Old Way
              </p>
              <h3 className="mt-2 font-heading text-xl font-bold text-ink">
                Informal groups &amp; chats
              </h3>
              <ul className="mt-6 space-y-3.5 text-sm leading-relaxed text-muted-foreground">
                {informalProblems.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <XCircle className="mt-0.5 size-4.5 shrink-0 text-destructive/80" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.article>

            {/* Bechedaw standard card */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink bg-ink p-6 text-primary-foreground shadow-elevated ring-1 ring-inset ring-white/12 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-brand/25 blur-3xl"
              />
              <p className="relative text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                Verified Platform
              </p>
              <h3 className="relative mt-2 font-heading text-xl font-bold text-white">
                The Bechedaw.com standard
              </h3>
              <ul className="relative mt-6 space-y-3.5 text-sm leading-relaxed text-white/82">
                {bechedawStandards.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          </div>
        </div>
      </section>

      {/* ------------------------- Three Stakeholders ----------------------- */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeader
            align="center"
            eyebrow="Role-Based Ecosystem"
            title="Built for buyers, sellers & moderators"
            description="Strict role separation keeps every interaction clear, fair, and auditable."
          />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {stakeholders.map(({ role, icon: Icon, description, points }, index) => (
              <motion.article
                key={role}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-surface ring-1 ring-ink/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated sm:p-7"
              >
                <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-background text-brand shadow-[0_1px_2px_rgb(16_20_44/0.05)]">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 font-heading text-lg font-bold text-ink">
                  {role}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-border/80 pt-5 text-xs leading-relaxed text-foreground sm:text-[13px]">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- Core Values ---------------------------- */}
      <section className="bg-band-luminous border-y border-ink/[0.08] py-16 sm:py-20">
        <div className="container-page">
          <SectionHeader
            eyebrow="Our Principles"
            title="How we protect every transaction"
            description="Every technical and moderation decision is built around safety, clarity, and real community value."
          />

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map(({ icon: Icon, title, description }, index) => (
              <motion.article
                key={title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex h-full flex-col rounded-2xl border border-ink/[0.08] bg-surface-tinted/70 p-6 transition-all duration-300 hover:border-foreground/15 hover:bg-card hover:shadow-surface"
              >
                <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-brand shadow-[0_1px_2px_rgb(16_20_44/0.06)]">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 font-heading text-base font-bold text-ink">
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

      {/* ---------------------- Terms & Privacy Anchors --------------------- */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <article
              id="terms"
              className="scroll-mt-24 rounded-3xl border border-border bg-card p-6 shadow-surface ring-1 ring-ink/[0.04] sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <FileText className="size-5" />
                </span>
                <h2 className="font-heading text-xl font-bold text-ink">
                  Terms of Service
                </h2>
              </div>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <li>
                  Sellers must hold an admin-approved account before creating or
                  publishing listings. Pending accounts may browse and purchase
                  as buyers.
                </li>
                <li>
                  Every submitted listing starts in a{" "}
                  <span className="font-semibold text-ink">pending</span> state
                  and becomes publicly visible only after moderator approval.
                </li>
                <li>
                  Order status and payment status are tracked separately. Only
                  buyers with{" "}
                  <span className="font-semibold text-ink">delivered</span>{" "}
                  orders may submit one review per order.
                </li>
                <li>
                  Fraudulent listings, duplicate payment attempts, or abusive
                  behavior may result in immediate account suspension.
                </li>
              </ul>
            </article>

            <article
              id="privacy"
              className="scroll-mt-24 rounded-3xl border border-border bg-card p-6 shadow-surface ring-1 ring-ink/[0.04] sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-success-soft text-success">
                  <LockKeyhole className="size-5" />
                </span>
                <h2 className="font-heading text-xl font-bold text-ink">
                  Privacy &amp; Security
                </h2>
              </div>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <li>
                  Authentication and sessions are managed securely with{" "}
                  <span className="font-semibold text-ink">BetterAuth</span> and
                  JWT verification across all protected API routes.
                </li>
                <li>
                  Role-based access control prevents users from accessing
                  resources belonging to other buyers, sellers, or admins.
                </li>
                <li>
                  Payment gateway secrets, database credentials, and AI API keys
                  live strictly in backend environment variables.
                </li>
                <li>
                  Bechedaw Assistant only receives safe, public listing metadata
                  to answer product questions accurately.
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* --------------------------- Bottom CTA ----------------------------- */}
      <section className="pb-16 sm:pb-20 lg:pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl border border-ink bg-ink px-6 py-10 text-primary-foreground shadow-elevated ring-1 ring-inset ring-white/12 sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 size-64 rounded-full bg-cool-glow/15 blur-3xl"
            />

            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                  Join the Community
                </p>
                <h2 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
                  Ready to buy smart or start selling?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/75 sm:text-base">
                  Explore moderated listings, apply for verified seller access,
                  or reach out to our team with any questions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/listings"
                  className={cn(
                    buttonVariants({ variant: "brand", size: "xl" }),
                    "group whitespace-nowrap"
                  )}
                >
                  Explore Listings
                  <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/become-seller"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "xl" }),
                    "whitespace-nowrap border-white/20 bg-white/5 text-white hover:border-white/35 hover:bg-white/12 hover:text-white"
                  )}
                >
                  Become a Seller
                </Link>
                <Link
                  href="/contact"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "xl" }),
                    "whitespace-nowrap text-white/85 hover:bg-white/10 hover:text-white"
                  )}
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
