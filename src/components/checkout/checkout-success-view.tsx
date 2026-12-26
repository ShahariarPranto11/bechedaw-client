"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "cn";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Package,
  RotateCw,
  ShoppingBag,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { verifyPaymentSession } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Order, PaymentRecord } from "@/types/order";

export function CheckoutSuccessView() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") ?? "";
  const orderId = searchParams.get("orderId") ?? "";

  const [retryToken, setRetryToken] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    order: Order;
    payment: PaymentRecord | null;
  } | null>(null);
  const [errorState, setErrorState] = useState<{
    key: string;
    message: string;
  } | null>(null);

  const missingParams = !sessionId || !orderId;
  const runKey = `${sessionId}|${orderId}|${retryToken}`;

  useEffect(() => {
    if (missingParams) return;
    let active = true;

    verifyPaymentSession({ sessionId, orderId })
      .then((data) => {
        if (!active) return;
        setErrorState(null);
        setResult({ key: runKey, order: data.order, payment: data.payment });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setErrorState({
          key: runKey,
          message:
            error instanceof Error
              ? error.message
              : "Could not verify payment right now.",
        });
      });

    return () => {
      active = false;
    };
  }, [missingParams, orderId, runKey, sessionId]);

  if (missingParams) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-surface sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-bold text-ink">
          Invalid payment callback
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Missing payment reference details. If you completed a payment, check
          your orders from your account.
        </p>
        <Link
          href="/listings"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-11 rounded-xl px-6 font-semibold",
          )}
        >
          Browse Listings
        </Link>
      </div>
    );
  }

  if (errorState?.key === runKey) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-surface sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-bold text-ink">
          Payment verification failed
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {errorState.message}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            type="button"
            variant="brand"
            size="lg"
            onClick={() => setRetryToken((prev) => prev + 1)}
            className="h-11 rounded-xl px-6 font-semibold"
          >
            <RotateCw className="size-4" />
            Retry Verification
          </Button>
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-xl px-6 font-semibold",
            )}
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  if (!result || result.key !== runKey) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-elevated">
        <Loader2 className="mx-auto size-10 animate-spin text-brand" />
        <h1 className="mt-5 font-heading text-2xl font-bold text-ink">
          Verifying your payment…
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Confirming your transaction securely with Stripe. Please don&apos;t
          close this tab.
        </p>
      </div>
    );
  }

  const { order, payment } = result;
  const transactionId = payment?.transactionId || order.transactionId || "—";

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-success/30 bg-card p-6 shadow-elevated sm:p-10">
      <div className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 className="size-8" />
        </span>
        <span className="mt-4 inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
          Payment Verified · Order Confirmed
        </span>
        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Thank you for your purchase!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your payment was verified server-side and the seller has been notified
          to prepare your shipment.
        </p>
      </div>

      {/* Item snapshot */}
      <div className="mt-7 flex items-center gap-4 rounded-2xl border border-border bg-surface-tinted/50 p-4">
        {order.listingSnapshot?.image && (
          <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
            <Image
              src={order.listingSnapshot.image}
              alt={order.listingSnapshot.title}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-base font-bold text-ink">
            {order.listingSnapshot?.title}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {order.listingSnapshot?.location}
          </p>
          <p className="mt-1.5 font-heading text-lg font-bold text-ink">
            {formatBDT(order.amount)}
          </p>
        </div>
      </div>

      {/* Receipt metadata */}
      <dl className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-border p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Order ID
          </dt>
          <dd className="mt-0.5 break-all font-mono text-xs font-semibold text-ink">
            {order._id}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Transaction ID
          </dt>
          <dd className="mt-0.5 break-all font-mono text-xs font-semibold text-ink">
            {transactionId}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Payment Status
          </dt>
          <dd className="mt-0.5 font-semibold capitalize text-success">
            {order.paymentStatus}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Shipping To
          </dt>
          <dd className="mt-0.5 text-xs font-medium text-ink">
            {order.shippingAddress?.fullName}, {order.shippingAddress?.street},{" "}
            {order.shippingAddress?.city}
          </dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/dashboard/user/orders"
          className={cn(
            buttonVariants({ variant: "brand", size: "xl" }),
            "rounded-xl px-6 font-semibold",
          )}
        >
          <Package className="size-4.5" />
          View My Orders
        </Link>
        <Link
          href="/listings"
          className={cn(
            buttonVariants({ variant: "outline", size: "xl" }),
            "rounded-xl px-6 font-semibold",
          )}
        >
          <ShoppingBag className="size-4.5" />
          Continue Browsing
        </Link>
      </div>
    </div>
  );
}
