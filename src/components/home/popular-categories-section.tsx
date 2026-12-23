"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import {
  Armchair,
  ArrowRight,
  Bike,
  BookOpen,
  Laptop,
  Refrigerator,
  Shirt,
  Tag,
  type LucideIcon,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { PREVIEW_CATEGORIES } from "@/data/preview-home";
import { fetchPopularCategories, getApiBaseUrl } from "@/lib/api";
import type { Category } from "@/types/category";

const FALLBACK_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80";

function getCategoryIcon(name: string): LucideIcon {
  const key = name.toLowerCase();
  if (key.includes("electronic") || key.includes("phone") || key.includes("laptop")) {
    return Laptop;
  }
  if (key.includes("furniture") || key.includes("sofa")) return Armchair;
  if (key.includes("vehicle") || key.includes("bike") || key.includes("car")) {
    return Bike;
  }
  if (key.includes("book")) return BookOpen;
  if (key.includes("fashion") || key.includes("watch") || key.includes("apparel")) {
    return Shirt;
  }
  if (key.includes("appliance") || key.includes("kitchen")) return Refrigerator;
  return Tag;
}

export function PopularCategoriesSection() {
  const apiBaseUrl = getApiBaseUrl();
  const [status, setStatus] = useState<"loading" | "ready">(
    apiBaseUrl ? "loading" : "ready"
  );
  const [categories, setCategories] = useState<Category[]>(
    apiBaseUrl ? [] : PREVIEW_CATEGORIES
  );

  useEffect(() => {
    if (!apiBaseUrl) return;

    const controller = new AbortController();

    fetchPopularCategories(controller.signal)
      .then((data) => {
        setCategories(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setCategories([]);
        setStatus("ready");
      });

    return () => controller.abort();
  }, [apiBaseUrl]);

  const visibleCategories = categories.slice(0, 6);

  return (
    <MotionConfig reducedMotion="user">
      <section className="bg-band-luminous border-y border-ink/[0.08] py-10 sm:py-12">
        <div className="container-page">
          {/* Compact header bar */}
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                Shop by Category
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Popular categories
              </h2>
            </div>

            <Link
              href="/categories"
              className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink transition-colors hover:text-brand sm:text-sm"
            >
              View all
              <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Single-row 6-column compact strip on desktop */}
          <div className="mt-6">
            {status === "loading" ? (
              <div
                aria-busy="true"
                aria-label="Loading categories"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-6"
              >
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex h-full flex-col items-center rounded-2xl border border-ink/[0.07] bg-surface-tinted/75 p-2 pb-3.5"
                  >
                    <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                    <Skeleton className="-mt-4 size-8 rounded-lg border border-border" />
                    <Skeleton className="mt-2 h-3.5 w-2/3 rounded-md" />
                    <Skeleton className="mt-1.5 h-2.5 w-1/2 rounded-md" />
                  </div>
                ))}
              </div>
            ) : visibleCategories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-background/70 px-6 py-8 text-center text-sm text-muted-foreground">
                Categories are being curated. Check back shortly.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-6">
                {visibleCategories.map((category, index) => {
                  const Icon = getCategoryIcon(category.name);
                  return (
                    <motion.div
                      key={category._id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full"
                    >
                      <Link
                        href={`/categories/${category._id}`}
                        className="group flex h-full flex-col items-center rounded-2xl border border-ink/[0.07] bg-surface-tinted/75 p-2 pb-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card hover:shadow-surface"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
                          <Image
                            src={category.image || FALLBACK_CATEGORY_IMAGE}
                            alt={category.name}
                            fill
                            sizes="(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 46vw"
                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/20 via-transparent to-transparent" />
                        </div>

                        <span className="relative z-10 -mt-4 flex size-8 items-center justify-center rounded-lg border border-border bg-card text-ink shadow-sm transition-colors group-hover:border-brand/40 group-hover:text-brand">
                          <Icon className="size-4" />
                        </span>

                        <h3 className="mt-2 w-full truncate px-1 font-heading text-[13px] font-semibold leading-tight text-ink transition-colors group-hover:text-brand">
                          {category.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                          {typeof category.listingCount === "number"
                            ? `${category.listingCount} listings`
                            : "Explore"}
                        </p>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
