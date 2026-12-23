"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { cn } from "cn";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

const popularSearches = [
  "iPhone",
  "Gaming laptop",
  "Sofa set",
  "Bicycle",
  "DSLR camera",
];

const trustPoints = [
  { icon: BadgeCheck, label: "Admin-verified sellers" },
  { icon: ShieldCheck, label: "Moderated listings" },
  { icon: CreditCard, label: "Secure online payments" },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function HeroSection() {
  const reduceMotion = useReducedMotion();

  const float = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, -8, 0] },
          transition: {
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut" as const,
            delay,
          },
        };

  return (
    <section className="relative isolate overflow-hidden">
      {/* Subtle architectural studio backdrop */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_78%_68%_at_50%_24%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 -z-10 size-[480px] rounded-full bg-brand-glow/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 -z-10 size-[380px] rounded-full bg-cool-glow/25 blur-3xl"
      />

      <div className="container-page grid items-center gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-16">
        {/* ------------------------------ Copy ------------------------------ */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="lg:col-span-6"
        >
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3.5 text-xs font-semibold text-ink shadow-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[11px] text-primary-foreground">
                <Sparkles className="size-3 text-brand" />
                New
              </span>
              Meet Bechedaw Assistant — your AI shopping guide
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-6 text-[2.6rem] font-bold leading-[1.05] text-ink sm:text-6xl lg:text-[4.1rem]"
          >
            Give great things a{" "}
            <span className="relative inline-block whitespace-nowrap text-brand">
              second life
              <svg
                aria-hidden="true"
                viewBox="0 0 300 16"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full"
              >
                <path
                  d="M2 11C60 4 140 2 298 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="opacity-30"
                />
              </svg>
            </span>
            .
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Bechedaw.com is your community marketplace for pre-owned goods.
            Discover affordable finds from verified neighbours, pay securely
            online, and turn things you no longer need into cash.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              href="/register?role=seller"
              className={cn(
                buttonVariants({ variant: "brand", size: "xl" }),
                "group",
              )}
            >
              <Store />
              Start Selling
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline", size: "xl" }),
                "border-ink/15 bg-card text-ink hover:border-ink/30 hover:bg-card",
              )}
            >
              Explore Listings
            </Link>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-7 flex flex-wrap items-center gap-2 text-sm"
          >
            <span className="mr-1 font-medium text-muted-foreground">
              Popular:
            </span>
            {popularSearches.map((term) => (
              <Link
                key={term}
                href={`/listings?search=${encodeURIComponent(term)}`}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
              >
                {term}
              </Link>
            ))}
          </motion.div>

          <motion.ul
            variants={fadeUp}
            className="mt-10 grid gap-3 border-t border-border pt-7 sm:grid-cols-3"
          >
            {trustPoints.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2.5 text-sm font-medium text-ink"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink-soft text-ink">
                  <Icon className="size-4.5" />
                </span>
                {label}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* ----------------------------- Visual ----------------------------- */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="relative lg:col-span-6"
        >
          <div
            aria-hidden="true"
            className="grid h-[460px] select-none grid-cols-6 grid-rows-6 gap-3 sm:h-[540px] sm:gap-4 lg:h-[590px]"
          >
            {/* Main editorial showcase card */}
            <div className="relative col-span-4 row-span-4 overflow-hidden rounded-3xl bg-muted shadow-elevated ring-1 ring-ink/[0.08]">
              <Image
                src="/images/hero/hero-furniture.jpg"
                alt="Mid-century olive-moss velvet sofa in a sunlit room"
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 34vw, 66vw"
                className="object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/45 via-ink/5 to-transparent" />

              <motion.div
                {...float(0)}
                className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/60 bg-card/92 px-3 py-1.5 text-xs font-semibold text-success shadow-md backdrop-blur-md sm:left-4 sm:top-4"
              >
                <ShieldCheck className="size-3.5" />
                Payment secured
              </motion.div>

              {/* Decorative listing preview card */}
              <motion.div
                {...float(1.2)}
                className="absolute inset-x-2 bottom-2 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[264px]"
              >
                <div className="rounded-xl border border-white/75 bg-card/94 p-2.5 shadow-elevated backdrop-blur-md sm:rounded-2xl sm:p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink sm:text-sm">
                        Mid-century velvet sofa
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground sm:text-xs">
                        <MapPin className="size-3 shrink-0" /> Dhanmondi, Dhaka
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-success-soft px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-success sm:text-[10px]">
                      Like new
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-border pt-2 sm:mt-2.5">
                    <span className="font-heading text-base font-bold text-ink sm:text-lg">
                      ৳18,500
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      <Star className="size-3.5 fill-brand text-brand" />
                      <span className="font-semibold text-ink">4.9</span>
                      <span className="hidden sm:inline">· Verified</span>
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Top-right decorative editorial tile */}
            <div className="relative col-span-2 row-span-3 overflow-hidden rounded-3xl bg-muted shadow-surface ring-1 ring-ink/[0.08]">
              <Image
                src="/images/hero/hero-tech.jpg"
                alt="Pre-owned aluminum laptop and wireless headphones on an oak desk"
                fill
                sizes="(min-width: 1024px) 17vw, 33vw"
                className="object-cover"
              />
            </div>

            {/* Bottom-right decorative editorial tile */}
            <div className="relative col-span-2 row-span-3 overflow-hidden rounded-3xl bg-muted shadow-surface ring-1 ring-ink/[0.08]">
              <Image
                src="/images/hero/hero-camera.jpg"
                alt="Retro silver-and-black mirrorless camera with leather strap on travertine"
                fill
                sizes="(min-width: 1024px) 17vw, 33vw"
                className="object-cover"
              />
            </div>

            {/* Decorative Assistant UI card */}
            <div className="relative col-span-4 row-span-2 flex flex-col justify-between gap-2.5 overflow-hidden rounded-3xl bg-ink p-4 text-primary-foreground shadow-elevated ring-1 ring-inset ring-white/12 sm:p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:32px_32px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-brand/30 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-primary-foreground/85">
                  <span className="flex size-6 items-center justify-center rounded-md bg-brand text-brand-foreground shadow-sm">
                    <Sparkles className="size-3.5" />
                  </span>
                  Bechedaw Assistant
                </div>
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                  AI
                </span>
              </div>

              <p className="relative w-fit max-w-full rounded-2xl rounded-tl-sm bg-white/10 px-3 py-1.5 text-xs leading-snug text-white/95 sm:text-[13px]">
                Used iPhone under ৳30,000 in Dhaka?
              </p>

              <div className="relative flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/90">
                <BadgeCheck className="size-4 shrink-0 text-emerald-400" />
                <span className="truncate">iPhone 13 · 128GB · ৳28,500</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
