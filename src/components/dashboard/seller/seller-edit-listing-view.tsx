"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { AlertCircle, ArrowLeft } from "lucide-react";

import { SellerListingForm } from "@/components/dashboard/seller/seller-listing-form";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchMyListingById } from "@/lib/api";
import type { Listing } from "@/types/listing";

export function SellerEditListingView({ listingId }: { listingId: string }) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "not_found" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchMyListingById(listingId, controller.signal)
      .then((data) => {
        if (!data) {
          setStatus("not_found");
          return;
        }
        setListing(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorMessage(
          error instanceof Error ? error.message : "Could not load listing.",
        );
        setStatus("error");
      });

    return () => controller.abort();
  }, [listingId]);

  if (status === "loading") {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-[540px] w-full rounded-3xl" />
      </div>
    );
  }

  if (status === "not_found" || status === "error" || !listing) {
    return (
      <div className="flex max-w-xl flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold text-ink">
          {status === "not_found"
            ? "Listing not found"
            : "Could not load listing"}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {errorMessage ||
            "This listing may have been deleted or does not belong to your seller account."}
        </p>
        <Link
          href="/dashboard/seller/listings"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-10 rounded-xl px-5 font-semibold",
          )}
        >
          <ArrowLeft className="size-4" />
          Back to My Listings
        </Link>
      </div>
    );
  }

  return <SellerListingForm key={listing._id} mode="edit" initial={listing} />;
}
