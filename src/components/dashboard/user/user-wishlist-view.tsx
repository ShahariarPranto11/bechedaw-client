"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { AlertCircle, Heart, Loader2, RotateCw, Trash2 } from "lucide-react";

import {
  ListingCard,
  ListingCardSkeleton,
} from "@/components/shared/listing-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { fetchMyWishlist, toggleWishlistItem } from "@/lib/api";
import type { Listing } from "@/types/listing";

export function UserWishlistView() {
  const [items, setItems] = useState<Listing[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchMyWishlist(controller.signal)
      .then((data) => {
        setItems(data);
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

  async function handleRemove(listingId: string) {
    setRemovingId(listingId);
    try {
      await toggleWishlistItem(listingId);
      setItems((prev) => prev.filter((item) => item._id !== listingId));
      toast.add({
        title: "Removed from wishlist",
        description: "The listing has been removed from your saved items.",
        type: "info",
      });
    } catch (error) {
      toast.add({
        title: "Could not remove item",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Saved for Later
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          My Wishlist
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Quickly revisit your favorite pre-owned finds across Bechedaw.com.
        </p>
      </div>

      {status === "loading" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <ListingCardSkeleton key={idx} />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
          <AlertCircle className="size-8 text-destructive" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            Could not load wishlist
          </h2>
          <Button
            type="button"
            variant="brand"
            size="lg"
            onClick={() => {
              setStatus("loading");
              setRetryToken((prev) => prev + 1);
            }}
            className="mt-5 h-10 rounded-xl px-5 font-semibold"
          >
            <RotateCw className="size-4" />
            Try Again
          </Button>
        </div>
      )}

      {status === "ready" && items.length === 0 && (
        <div className="rounded-3xl border border-dashed border-border bg-card/80 px-6 py-16 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Heart className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-ink">
            Your wishlist is empty
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Tap the Save button on any listing to keep track of it here.
          </p>
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "mt-6 h-10 rounded-xl px-5 font-semibold",
            )}
          >
            Browse Listings
          </Link>
        </div>
      )}

      {status === "ready" && items.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="flex h-full flex-col gap-2">
              <div className="flex-1">
                <ListingCard listing={item} />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={removingId === item._id}
                onClick={() => handleRemove(item._id)}
                className="h-9 w-full rounded-xl text-xs font-semibold text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
              >
                {removingId === item._id ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Trash2 />
                )}
                Remove from Wishlist
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
