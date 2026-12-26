"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "cn";
import { ArrowLeft, Loader2, RefreshCcw, XCircle } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cancelPendingOrder } from "@/lib/api";

export function CheckoutCancelView() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const listingId = searchParams.get("listingId") ?? "";

  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  async function handleCancelOrder() {
    if (!orderId) return;
    setCancelling(true);
    try {
      await cancelPendingOrder(orderId);
      setCancelled(true);
      toast.add({
        title: "Order cancelled",
        description: "The unpaid pending order has been cancelled.",
        type: "info",
      });
    } catch (error) {
      toast.add({
        title: "Could not cancel order",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-elevated sm:p-10">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <XCircle className="size-7" />
      </span>

      <h1 className="mt-5 font-heading text-2xl font-bold text-ink">
        {cancelled ? "Order cancelled" : "Checkout cancelled"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {cancelled
          ? "Your unpaid pending order has been cancelled. No payment was charged."
          : "You exited the Stripe checkout before completing payment. No charge was made to your card."}
      </p>

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        {listingId && (
          <Link
            href={`/checkout/${listingId}`}
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "h-11 rounded-xl px-6 font-semibold",
            )}
          >
            <RefreshCcw className="size-4" />
            Try Again
          </Link>
        )}
        <Link
          href="/listings"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 rounded-xl px-6 font-semibold",
          )}
        >
          <ArrowLeft className="size-4" />
          Browse Listings
        </Link>
      </div>

      {orderId && !cancelled && (
        <div className="mt-5 border-t border-border pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={cancelling}
            onClick={handleCancelOrder}
            className="text-xs text-muted-foreground hover:text-destructive"
          >
            {cancelling ? (
              <>
                <Loader2 className="animate-spin" />
                Cancelling pending order…
              </>
            ) : (
              "Cancel this unpaid order"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
