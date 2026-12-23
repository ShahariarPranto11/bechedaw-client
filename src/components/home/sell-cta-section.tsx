"use client";

import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { cn } from "cn";
import { ArrowRight, CheckCircle2, Store } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

const perks = [
  "Fast admin approval",
  "Protected payments",
  "Full seller analytics",
] as const;

export function SellCtaSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container-page">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-3xl border border-ink bg-ink px-6 py-12 text-primary-foreground shadow-elevated ring-1 ring-inset ring-white/12 sm:px-12 sm:py-16 lg:px-16"
          >
            {/* Subtle architectural white grid + dual restrained ambient lights */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-cool-glow/15 blur-3xl"
            />

            <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                  Become a Verified Seller
                </p>
                <h2 className="mt-3 font-heading text-2xl font-bold leading-[1.1] tracking-[-0.025em] text-primary-foreground sm:text-3xl lg:text-[2.4rem]">
                  Ready to turn unused items into cash?
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
                  Join trusted community sellers on Bechedaw.com. Get verified
                  once, publish moderated listings that stand out, and receive
                  safe online payouts with zero hassle.
                </p>

                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-xs font-medium text-primary-foreground/85 sm:text-sm">
                  {perks.map((perk) => (
                    <li key={perk} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 shrink-0 text-brand" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:flex-col lg:justify-end xl:flex-row">
                <Link
                  href="/register?role=seller"
                  className={cn(
                    buttonVariants({ variant: "brand", size: "xl" }),
                    "group whitespace-nowrap"
                  )}
                >
                  <Store />
                  Start Selling
                  <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/become-seller"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "xl" }),
                    "whitespace-nowrap border-white/20 bg-white/5 text-white hover:border-white/35 hover:bg-white/12 hover:text-white"
                  )}
                >
                  Apply to Upgrade
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
