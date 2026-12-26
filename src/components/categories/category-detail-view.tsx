"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { AlertCircle, ArrowLeft, ChevronRight, Tag } from "lucide-react";

import {
  ListingsExplorer,
  ListingsExplorerSkeleton,
} from "@/components/listings/listings-explorer";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategoryById } from "@/lib/api";
import type { Category } from "@/types/category";

const FALLBACK_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80";

export function CategoryDetailView({ id }: { id: string }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);

  const status: "loading" | "ready" | "not_found" | "error" =
    errorId === id
      ? "error"
      : resolvedId !== id
        ? "loading"
        : category
          ? "ready"
          : "not_found";

  useEffect(() => {
    const controller = new AbortController();

    fetchCategoryById(id, controller.signal)
      .then((data) => {
        setCategory(data);
        setErrorId(null);
        setResolvedId(id);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorId(id);
      });

    return () => controller.abort();
  }, [id]);

  if (status === "loading") {
    return (
      <div className="space-y-8">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <ListingsExplorerSkeleton />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-20 text-center shadow-surface">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          Could not load category
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Please check that the API server is running and try again.
        </p>
        <Link
          href="/categories"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-10 rounded-xl px-5 font-semibold",
          )}
        >
          <ArrowLeft className="size-4" />
          All Categories
        </Link>
      </div>
    );
  }

  if (status === "not_found" || !category) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/80 px-6 py-20 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-ink-soft text-ink">
          <Tag className="size-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          Category not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          The category you requested does not exist or is no longer active.
        </p>
        <Link
          href="/categories"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-10 rounded-xl px-5 font-semibold",
          )}
        >
          <ArrowLeft className="size-4" />
          Browse Categories
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm"
      >
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/categories" className="transition-colors hover:text-ink">
          Categories
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-ink">{category.name}</span>
      </nav>

      {/* Category banner */}
      <div className="flex flex-col gap-5 overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-surface sm:flex-row sm:items-center sm:p-6">
        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-2xl bg-muted sm:h-28 sm:w-40">
          <Image
            src={category.image || FALLBACK_CATEGORY_IMAGE}
            alt={category.name}
            fill
            sizes="160px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <span className="inline-flex rounded-md bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
            {typeof category.listingCount === "number"
              ? `${category.listingCount} active listings`
              : "Category"}
          </span>
          <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {category.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {category.description}
          </p>
        </div>
      </div>

      <Suspense fallback={<ListingsExplorerSkeleton />}>
        <ListingsExplorer
          fixedCategory={{ _id: category._id, name: category.name }}
        />
      </Suspense>
    </div>
  );
}
