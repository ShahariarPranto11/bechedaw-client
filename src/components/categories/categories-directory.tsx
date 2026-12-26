"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Armchair,
  ArrowRight,
  Bike,
  BookOpen,
  Laptop,
  Refrigerator,
  RotateCw,
  Shirt,
  Tag,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategories } from "@/lib/api";
import type { Category } from "@/types/category";

const FALLBACK_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80";

function getCategoryIcon(name: string): LucideIcon {
  const key = name.toLowerCase();
  if (
    key.includes("electronic") ||
    key.includes("phone") ||
    key.includes("laptop")
  ) {
    return Laptop;
  }
  if (key.includes("furniture") || key.includes("sofa")) return Armchair;
  if (key.includes("vehicle") || key.includes("bike") || key.includes("car")) {
    return Bike;
  }
  if (key.includes("book")) return BookOpen;
  if (
    key.includes("fashion") ||
    key.includes("watch") ||
    key.includes("apparel")
  ) {
    return Shirt;
  }
  if (key.includes("appliance") || key.includes("kitchen")) return Refrigerator;
  return Tag;
}

export function CategoriesDirectory() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories({ active: true }, controller.signal)
      .then((data) => {
        setCategories(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setStatus("error");
      });

    return () => controller.abort();
  }, [retryToken]);

  if (status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading categories"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-surface"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-3 p-5">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-semibold text-ink">
          Could not load categories
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          Please make sure the API server is running and try again.
        </p>
        <Button
          type="button"
          variant="brand"
          size="lg"
          className="mt-6 h-10 rounded-xl px-5"
          onClick={() => {
            setStatus("loading");
            setRetryToken((prev) => prev + 1);
          }}
        >
          <RotateCw className="size-4" />
          Try Again
        </Button>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card/75 px-6 py-16 text-center text-sm text-muted-foreground">
        No categories are available right now. Check back shortly.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => {
        const Icon = getCategoryIcon(category.name);
        return (
          <Link
            key={category._id}
            href={`/categories/${category._id}`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-elevated"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
              <Image
                src={category.image || FALLBACK_CATEGORY_IMAGE}
                alt={category.name}
                fill
                sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/35 via-transparent to-transparent" />
              <span className="absolute right-3 top-3 rounded-lg bg-ink/80 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                {typeof category.listingCount === "number"
                  ? `${category.listingCount} listings`
                  : "Active"}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" />
                </span>
                <h2 className="font-heading text-lg font-bold text-ink transition-colors group-hover:text-brand">
                  {category.name}
                </h2>
              </div>

              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {category.description}
              </p>

              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand">
                Explore category
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
