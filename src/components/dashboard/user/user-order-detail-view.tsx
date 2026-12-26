"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  MapPin,
  Printer,
  Star,
} from "lucide-react";

import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/order-status-badge";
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
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { createReview, fetchOrderById, updateOrderStatus } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Order } from "@/types/order";
import type { UserReviewRecord } from "@/types/review";

const TIMELINE_STEPS = [
  { key: "pending", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
] as const;

type OrderDetailData = Order & { review?: UserReviewRecord | null };

export function UserOrderDetailView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [markingDelivered, setMarkingDelivered] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchOrderById(orderId, controller.signal)
      .then((data) => {
        setOrder(data);
        setErrorMsg(null);
        setResolvedId(orderId);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorMsg(
          error instanceof Error ? error.message : "Could not load order.",
        );
        setResolvedId(orderId);
      });

    return () => controller.abort();
  }, [orderId]);

  if (resolvedId !== orderId) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-32 w-full rounded-3xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-3xl lg:col-span-7" />
          <Skeleton className="h-72 rounded-3xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
        <AlertCircle className="size-8 text-destructive" />
        <h1 className="mt-4 font-heading text-xl font-bold text-ink">
          {errorMsg || "Order not found"}
        </h1>
        <Link
          href="/dashboard/user/orders"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-10 rounded-xl px-5 font-semibold",
          )}
        >
          <ArrowLeft className="size-4" />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStepIndex = TIMELINE_STEPS.findIndex(
    (step) => step.key === order.status,
  );
  const sellerObj =
    typeof order.sellerId === "object" ? order.sellerId : null;
  const transactionId =
    order.payment?.transactionId || order.transactionId || null;

  async function handleMarkDelivered() {
    if (!order) return;
    setMarkingDelivered(true);
    try {
      const updated = await updateOrderStatus(order._id, "delivered");
      setOrder((prev) => (prev ? { ...prev, status: updated.status } : prev));
      toast.add({
        title: "Order marked as delivered",
        description: "You can now leave a review below.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Update failed",
        description:
          error instanceof Error ? error.message : "Could not update order.",
        type: "error",
      });
    } finally {
      setMarkingDelivered(false);
      setConfirmOpen(false);
    }
  }

  async function handleSubmitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order) return;
    setReviewError(null);

    if (comment.trim().length < 5) {
      setReviewError("Please write at least 5 characters for your review.");
      return;
    }

    setSubmittingReview(true);
    try {
      const created = await createReview({
        orderId: order._id,
        rating,
        comment: comment.trim(),
      });
      setOrder((prev) => (prev ? { ...prev, review: created } : prev));
      setComment("");
      toast.add({
        title: "Review submitted!",
        description: "Thank you for sharing feedback with the community.",
        type: "success",
      });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Could not submit review.";
      setReviewError(msg);
      toast.add({
        title: "Review failed",
        description: msg,
        type: "error",
      });
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" />
          Back to My Orders
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {order.paymentStatus === "paid" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="h-9 rounded-xl px-3.5 font-semibold"
            >
              <Printer className="size-4" />
              Print / Save Receipt
            </Button>
          )}
          {order.status === "shipped" && (
            <Button
              type="button"
              variant="brand"
              size="sm"
              disabled={markingDelivered}
              onClick={() => setConfirmOpen(true)}
              className="h-9 rounded-xl px-3.5 font-semibold"
            >
              {markingDelivered ? (
                <Loader2 className="animate-spin" />
              ) : (
                <CheckCircle2 />
              )}
              Mark as Delivered
            </Button>
          )}
        </div>
      </div>

      {/* Header card */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-surface">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold text-muted-foreground">
              Order ID: {order._id}
            </p>
            <h1 className="mt-1 font-heading text-2xl font-bold text-ink">
              {order.listingSnapshot?.title}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Placed on{" "}
              {new Intl.DateTimeFormat("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(order.createdAt))}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PaymentStatusBadge status={order.paymentStatus} />
            <OrderStatusBadge status={order.status} />
          </div>
        </div>

        {/* Timeline */}
        {currentStepIndex >= 0 ? (
          <ol className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-6 sm:grid-cols-4">
            {TIMELINE_STEPS.map((step, idx) => {
              const completed = idx <= currentStepIndex;
              return (
                <li key={step.key} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                      completed
                        ? "border-brand bg-brand text-brand-foreground"
                        : "border-border bg-muted text-muted-foreground",
                    )}
                  >
                    {completed ? <Check className="size-3.5" /> : idx + 1}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      completed ? "text-ink" : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="mt-5 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive">
            This order is currently {order.status}.
          </div>
        )}
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Item snapshot */}
          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-surface sm:flex-row">
            {order.listingSnapshot?.image && (
              <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-muted sm:w-44">
                <Image
                  src={order.listingSnapshot.image}
                  alt={order.listingSnapshot.title}
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-heading text-lg font-bold text-ink">
                {order.listingSnapshot?.title}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5 text-brand" />
                {order.listingSnapshot?.location}
              </p>
              <p className="text-xs capitalize text-muted-foreground">
                Condition: {order.listingSnapshot?.condition}
              </p>
              <p className="pt-1 font-heading text-2xl font-bold text-ink">
                {formatBDT(order.amount)}
              </p>
            </div>
          </div>

          {/* Review section */}
          {order.status === "delivered" && (
            <div
              id="review"
              className="rounded-3xl border border-border bg-card p-6 shadow-surface print:hidden"
            >
              <h2 className="font-heading text-lg font-bold text-ink">
                {order.review ? "Your Review" : "Leave a Review"}
              </h2>

              {order.review ? (
                <div className="mt-4 space-y-2 rounded-2xl border border-success/25 bg-success-soft/45 p-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={cn(
                          "size-4",
                          idx < order.review!.rating
                            ? "fill-brand text-brand"
                            : "text-border",
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-ink">
                    &ldquo;{order.review.comment}&rdquo;
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-ink">
                      Rating
                    </Label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          aria-label={`Rate ${value} out of 5`}
                          className="rounded-lg p-1.5 transition-colors hover:bg-brand-soft/60"
                        >
                          <Star
                            className={cn(
                              "size-6",
                              value <= rating
                                ? "fill-brand text-brand"
                                : "text-border",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="review-comment"
                      className="text-xs font-semibold text-ink"
                    >
                      Comment
                    </Label>
                    <Textarea
                      id="review-comment"
                      rows={3}
                      placeholder="How was the item condition, communication, and delivery?"
                      value={comment}
                      onChange={(event) => {
                        setComment(event.target.value);
                        if (reviewError) setReviewError(null);
                      }}
                      className="rounded-xl bg-surface-tinted/45"
                    />
                    {reviewError && (
                      <p role="alert" className="text-xs text-destructive">
                        {reviewError}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    variant="brand"
                    disabled={submittingReview}
                    className="h-10 rounded-xl px-5 font-semibold"
                  >
                    {submittingReview ? (
                      <>
                        <Loader2 className="animate-spin" />
                        Submitting…
                      </>
                    ) : (
                      "Submit Review"
                    )}
                  </Button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right info cards */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-surface">
            <h2 className="font-heading text-base font-bold text-ink">
              Payment Summary
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <PaymentStatusBadge status={order.paymentStatus} />
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Method</dt>
                <dd className="font-medium capitalize text-ink">
                  {order.payment?.method || order.paymentMethod || "Stripe"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Transaction ID</dt>
                <dd className="max-w-[190px] break-all text-right font-mono text-[11px] font-semibold text-ink">
                  {transactionId || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-border pt-3">
                <dt className="font-semibold text-ink">Total Paid</dt>
                <dd className="font-heading text-lg font-bold text-ink">
                  {formatBDT(order.amount)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-surface">
            <h2 className="font-heading text-base font-bold text-ink">
              Shipping Address
            </h2>
            <div className="mt-3 space-y-1 text-sm text-muted-foreground">
              <p className="font-semibold text-ink">
                {order.shippingAddress?.fullName}
              </p>
              <p>{order.shippingAddress?.phone}</p>
              <p>{order.shippingAddress?.street}</p>
              <p>
                {order.shippingAddress?.area
                  ? `${order.shippingAddress.area}, `
                  : ""}
                {order.shippingAddress?.city}
              </p>
              {order.shippingAddress?.notes && (
                <p className="pt-1 text-xs italic">
                  Note: {order.shippingAddress.notes}
                </p>
              )}
            </div>
          </div>

          {sellerObj && (
            <div className="rounded-3xl border border-border bg-card p-6 shadow-surface">
              <h2 className="font-heading text-base font-bold text-ink">
                Seller Information
              </h2>
              <p className="mt-2 text-sm font-semibold text-ink">
                {sellerObj.businessName || sellerObj.name}
              </p>
              <p className="text-xs text-muted-foreground">{sellerObj.name}</p>
              {sellerObj.email && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {sellerObj.email}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm order delivery?</AlertDialogTitle>
            <AlertDialogDescription>
              Once marked as delivered, you can submit one verified review for
              this order.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={markingDelivered}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={markingDelivered}
              onClick={handleMarkDelivered}
            >
              Yes, mark delivered
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
