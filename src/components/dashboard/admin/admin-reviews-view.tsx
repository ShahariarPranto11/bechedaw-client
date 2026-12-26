"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  RotateCw,
  Star,
  Trash2,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { deleteAdminReview, fetchAdminReviews } from "@/lib/api";
import type { AdminReviewRecord } from "@/types/admin";

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function AdminReviewsView() {
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retryToken, setRetryToken] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<AdminReviewRecord | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminReviews(controller.signal)
      .then((data) => {
        setReviews(data);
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

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeletingId(target._id);
    try {
      await deleteAdminReview(target._id);
      setReviews((prev) => prev.filter((r) => r._id !== target._id));
      toast.add({
        title: "Review removed",
        description: "The review has been permanently deleted.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Could not remove review",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Trust & Safety
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Manage Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor community feedback and remove abusive or fraudulent reviews.
        </p>
      </div>

      {status === "loading" && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-2xl" />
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

      {status === "ready" && reviews.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/80 px-6 py-16 text-center">
          <MessageSquare className="size-8 text-muted-foreground" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            No reviews yet
          </h2>
        </div>
      )}

      {status === "ready" && reviews.length > 0 && (
        <div className="space-y-3">
          {reviews.map((review) => {
            const reviewerName =
              typeof review.reviewerId === "object"
                ? review.reviewerId.name
                : "Buyer";
            const sellerName =
              typeof review.sellerId === "object"
                ? review.sellerId.businessName || review.sellerId.name
                : "Seller";
            const listingTitle =
              typeof review.listingId === "object"
                ? review.listingId.title
                : "Listing";

            return (
              <div
                key={review._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-surface sm:flex-row sm:items-start"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">
                      <Star className="size-3 fill-brand text-brand" />
                      {review.rating}/5
                    </span>
                    <p className="truncate text-sm font-semibold text-ink">
                      {listingTitle}
                    </p>
                    <span className="text-xs text-muted-foreground">
                      · {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <p className="text-xs text-muted-foreground">
                    By <strong className="text-ink">{reviewerName}</strong> for
                    seller <strong className="text-ink">{sellerName}</strong>
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={deletingId === review._id}
                  onClick={() => setDeleteTarget(review)}
                  className="h-8 shrink-0 rounded-lg border-destructive/25 px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  {deletingId === review._id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                  Remove
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this review?</AlertDialogTitle>
            <AlertDialogDescription>
              This review will be permanently deleted from Bechedaw.com.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(deletingId)}
              onClick={handleConfirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Yes, remove review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
