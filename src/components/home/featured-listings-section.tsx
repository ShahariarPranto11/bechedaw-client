"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { cn } from "cn";
import { AlertCircle, PackageSearch, RotateCw, Store } from "lucide-react";

import {
  ListingCard,
  ListingCardSkeleton,
} from "@/components/shared/listing-card";
import { SectionHeader } from "@/components/shared/section-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { PREVIEW_FEATURED_LISTINGS } from "@/data/preview-home";
import { fetchFeaturedListings, getApiBaseUrl } from "@/lib/api";
import type { Listing } from "@/types/listing";

type FetchStatus = "loading" | "ready" | "error";

export function FeaturedListingsSection() {
  const apiBaseUrl = getApiBaseUrl();
  const [status, setStatus] = useState<FetchStatus>(
    apiBaseUrl ? "loading" : "ready"
  );
  const [listings, setListings] = useState<Listing[]>(
    apiBaseUrl ? [] : PREVIEW_FEATURED_LISTINGS
  );
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!apiBaseUrl) return;

    const controller = new AbortController();

    fetchFeaturedListings(controller.signal)
      .then((data) => {
        setListings(data.slice(0, 6));
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setStatus("error");
      });

    return () => controller.abort();
  }, [apiBaseUrl, retryToken]);

  function handleRetry() {
    setStatus("loading");
    setRetryToken((prev) => prev + 1);
  }

  return (
    <MotionConfig reducedMotion="user">
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container-page">
          <SectionHeader
            eyebrow="Featured Finds"
            title="Hand-picked listings ready to ship"
            description="Approved by moderators from verified community sellers across Bangladesh."
            action={{ label: "Browse all listings", href: "/listings" }}
          />

          <div className="mt-10 sm:mt-12">
            {status === "loading" && (
              <div
                aria-busy="true"
                aria-label="Loading featured listings"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {Array.from({ length: 6 }).map((_, index) => (
                  <ListingCardSkeleton key={index} />
                ))}
              </div>
            )}

            {status === "error" && (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-14 text-center shadow-surface">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                  <AlertCircle className="size-6" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-ink">
                  Could not load featured listings
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                  We ran into a problem reaching the marketplace server. Please
                  check your connection and try again.
                </p>
                <Button
                  type="button"
                  variant="brand"
                  size="lg"
                  className="mt-6 h-10 rounded-xl px-5"
                  onClick={handleRetry}
                >
                  <RotateCw className="size-4" />
                  Try Again
                </Button>
              </div>
            )}

            {status === "ready" && listings.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-ink-soft text-ink">
                  <PackageSearch className="size-6" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-ink">
                  No featured listings yet
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                  Moderated picks will appear here once sellers publish featured
                  items. You can browse all listings or list your first product.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/listings"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "h-10 rounded-xl px-5 font-semibold"
                    )}
                  >
                    Explore All Listings
                  </Link>
                  <Link
                    href="/register?role=seller"
                    className={cn(
                      buttonVariants({ variant: "brand", size: "lg" }),
                      "h-10 rounded-xl px-5 font-semibold"
                    )}
                  >
                    <Store className="size-4" />
                    Start Selling
                  </Link>
                </div>
              </div>
            )}

            {status === "ready" && listings.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing, index) => (
                  <motion.div
                    key={listing._id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.45,
                      delay: Math.min(index * 0.05, 0.25),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="h-full"
                  >
                    <ListingCard listing={listing} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
