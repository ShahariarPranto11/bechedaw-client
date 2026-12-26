"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { AlertCircle, RotateCw, Star } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchMyPurchases, fetchMyReviews } from "@/lib/api";
import type { Order } from "@/types/order";
import type { UserReviewRecord } from "@/types/review";

export function UserReviewsView() {
  const [reviews, setReviews] = useState<UserReviewRecord[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchMyReviews(controller.signal),
      fetchMyPurchases(controller.signal),
    ])
      .then(([revList, orders]) => {
        setReviews(revList);
        setPendingOrders(
          orders.filter(
            (ord) => ord.status === "delivered" && !ord.hasReview,
          ),
        );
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

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Community Feedback
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          My Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          You can leave one verified review per delivered order.
        </p>
      </div>

      {status === "loading" && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
          <AlertCircle className="size-8 text-destructive" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            Could not load reviews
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

      {status === "ready" && (
        <>
          {pendingOrders.length > 0 && (
            <div className="space-y-3 rounded-3xl border border-brand/25 bg-brand-soft/35 p-5 sm:p-6">
              <h2 className="font-heading text-base font-bold text-ink">
                Waiting for your review ({pendingOrders.length})
              </h2>
              <div className="space-y-2.5">
                {pendingOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {order.listingSnapshot?.title}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </p>
                    </div>
                    <Link
                      href={`/dashboard/user/orders/${order._id}#review`}
                      className={cn(
                        buttonVariants({ variant: "brand", size: "sm" }),
                        "h-8 rounded-lg px-3 text-xs font-semibold",
                      )}
                    >
                      <Star />
                      Write Review
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card/80 px-6 py-16 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-ink-soft text-ink">
                <Star className="size-6" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-bold text-ink">
                No reviews submitted yet
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Once an order is marked delivered, you can share your experience
                with future buyers.
              </p>
              <Link
                href="/dashboard/user/orders"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "mt-6 h-10 rounded-xl px-5 font-semibold",
                )}
              >
                View My Orders
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {reviews.map((review) => {
                const listingObj =
                  typeof review.listingId === "object"
                    ? review.listingId
                    : null;
                const sellerObj =
                  typeof review.sellerId === "object" ? review.sellerId : null;
                return (
                  <article
                    key={review._id}
                    className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-surface"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {listingObj ? (
                          <Link
                            href={`/listings/${listingObj._id}`}
                            className="truncate font-heading text-base font-bold text-ink hover:text-brand"
                          >
                            {listingObj.title}
                          </Link>
                        ) : (
                          <p className="font-heading text-base font-bold text-ink">
                            Listing
                          </p>
                        )}
                        {sellerObj && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Seller: {sellerObj.businessName || sellerObj.name}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">
                        <Star className="size-3.5 fill-brand text-brand" />
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-foreground">
                      &ldquo;{review.comment}&rdquo;
                    </p>

                    <p className="mt-auto pt-4 text-[11px] text-muted-foreground">
                      Submitted{" "}
                      {new Intl.DateTimeFormat("en-US", {
                        dateStyle: "medium",
                      }).format(new Date(review.createdAt))}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
