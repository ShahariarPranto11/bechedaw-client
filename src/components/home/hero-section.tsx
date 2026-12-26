"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { cn } from "cn";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Compass,
  CreditCard,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { fetchFeaturedListings } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Listing } from "@/types/listing";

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
  const [heroListings, setHeroListings] = useState<Listing[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchFeaturedListings(controller.signal)
      .then((items) => {
        setHeroListings(items.slice(0, 3));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const primaryItem = heroListings[0] ?? null;
  const secondItem = heroListings[1] ?? null;
  const thirdItem = heroListings[2] ?? null;

  function openAssistant(prompt?: string) {
    window.dispatchEvent(
      new CustomEvent("bechedaw:open-assistant", {
        detail: prompt ? { prompt } : undefined,
      }),
    );
  }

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
              href="/listings"
              className={cn(
                buttonVariants({ variant: "brand", size: "xl" }),
                "group",
              )}
            >
              <Compass />
              Explore Listings
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "outline", size: "xl" }),
                "border-ink/15 bg-card text-ink hover:border-ink/30 hover:bg-card",
              )}
            >
              <UserPlus />
              Create Account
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
          <div className="grid h-[460px] grid-cols-6 grid-rows-6 gap-3 sm:h-[540px] sm:gap-4 lg:h-[590px]">
            {/* Main live listing showcase card */}
            <Link
              href={primaryItem ? `/listings/${primaryItem._id}` : "/listings"}
              className="group relative col-span-4 row-span-4 overflow-hidden rounded-3xl bg-muted shadow-elevated ring-1 ring-ink/[0.08]"
            >
              <Image
                src={primaryItem?.images?.[0] || "/images/hero/hero-furniture.jpg"}
                alt={primaryItem?.title || "Featured pre-owned listing on Bechedaw"}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 34vw, 66vw"
                className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/55 via-ink/10 to-transparent" />

              <motion.div
                {...float(0)}
                className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/60 bg-card/92 px-3 py-1.5 text-xs font-semibold text-success shadow-md backdrop-blur-md sm:left-4 sm:top-4"
              >
                <ShieldCheck className="size-3.5" />
                Payment secured
              </motion.div>

              {/* Live listing preview card */}
              <motion.div
                {...float(1.2)}
                className="absolute inset-x-2 bottom-2 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[272px]"
              >
                <div className="rounded-xl border border-white/75 bg-card/94 p-2.5 shadow-elevated backdrop-blur-md transition-colors group-hover:border-brand/40 sm:rounded-2xl sm:p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink group-hover:text-brand sm:text-sm">
                        {primaryItem?.title || "Featured Marketplace Deal"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground sm:text-xs">
                        <MapPin className="size-3 shrink-0" />
                        <span className="truncate">
                          {primaryItem?.location || "Dhaka, Bangladesh"}
                        </span>
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-success-soft px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-success sm:text-[10px]">
                      {primaryItem?.condition || "Verified"}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-border pt-2 sm:mt-2.5">
                    <span className="font-heading text-base font-bold text-ink sm:text-lg">
                      {primaryItem ? formatBDT(primaryItem.price) : "Explore"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
                      View item
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                </div>
              </motion.div>
            </Link>

            {/* Top-right live listing tile */}
            <Link
              href={secondItem ? `/listings/${secondItem._id}` : "/listings"}
              className="group relative col-span-2 row-span-3 overflow-hidden rounded-3xl bg-muted shadow-surface ring-1 ring-ink/[0.08]"
            >
              <Image
                src={secondItem?.images?.[0] || "/images/hero/hero-tech.jpg"}
                alt={secondItem?.title || "Browse pre-owned electronics"}
                fill
                sizes="(min-width: 1024px) 17vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/75 via-ink/15 to-transparent" />
              {secondItem && (
                <div className="absolute inset-x-2.5 bottom-2.5 text-white">
                  <p className="truncate text-xs font-semibold leading-tight">
                    {secondItem.title}
                  </p>
                  <p className="mt-0.5 font-heading text-xs font-bold text-brand-soft">
                    {formatBDT(secondItem.price)}
                  </p>
                </div>
              )}
            </Link>

            {/* Bottom-right live listing tile */}
            <Link
              href={thirdItem ? `/listings/${thirdItem._id}` : "/listings"}
              className="group relative col-span-2 row-span-3 overflow-hidden rounded-3xl bg-muted shadow-surface ring-1 ring-ink/[0.08]"
            >
              <Image
                src={thirdItem?.images?.[0] || "/images/hero/hero-camera.jpg"}
                alt={thirdItem?.title || "Browse verified pre-owned deals"}
                fill
                sizes="(min-width: 1024px) 17vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/75 via-ink/15 to-transparent" />
              {thirdItem && (
                <div className="absolute inset-x-2.5 bottom-2.5 text-white">
                  <p className="truncate text-xs font-semibold leading-tight">
                    {thirdItem.title}
                  </p>
                  <p className="mt-0.5 font-heading text-xs font-bold text-brand-soft">
                    {formatBDT(thirdItem.price)}
                  </p>
                </div>
              )}
            </Link>

            {/* Interactive Assistant card connected to live Bechedaw Assistant */}
            <button
              type="button"
              onClick={() => openAssistant()}
              className="group relative col-span-4 row-span-2 flex flex-col justify-between gap-2.5 overflow-hidden rounded-3xl bg-ink p-4 text-left text-primary-foreground shadow-elevated ring-1 ring-inset ring-white/12 transition-all hover:-translate-y-0.5 hover:ring-brand/60 sm:p-5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:32px_32px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-brand/30 blur-2xl"
              />
              <div className="relative flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-primary-foreground/90">
                  <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-card ring-2 ring-brand/70">
                    <Image
                      src="/images/ai-support-robot.jpg"
                      alt="Bechedaw AI Assistant"
                      fill
                      sizes="28px"
                      className="object-cover"
                    />
                  </span>
                  Bechedaw Assistant
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/25 px-2 py-0.5 text-[10px] font-semibold text-white transition-colors group-hover:bg-brand">
                  Ask AI
                  <ArrowUpRight className="size-3" />
                </span>
              </div>

              <p className="relative w-fit max-w-full rounded-2xl rounded-tl-sm bg-white/10 px-3 py-1.5 text-xs leading-snug text-white/95 sm:text-[13px]">
                Used iPhone under ৳50,000 in Dhaka?
              </p>

              <div className="relative flex w-full items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/90 transition-colors group-hover:border-brand/40 group-hover:bg-white/[0.12]">
                <span className="flex items-center gap-1.5 truncate">
                  <BadgeCheck className="size-4 shrink-0 text-emerald-400" />
                  <span className="truncate">
                    Click to chat with AI & find live deals
                  </span>
                </span>
                <Sparkles className="size-3.5 shrink-0 text-brand" />
              </div>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
