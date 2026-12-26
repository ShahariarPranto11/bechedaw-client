"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  PackageSearch,
  RotateCw,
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
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { fetchMyPurchases, updateOrderStatus } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Order, OrderStatus } from "@/types/order";

const STATUS_TABS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function UserOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [activeTab, setActiveTab] = useState<OrderStatus | "all">("all");
  const [retryToken, setRetryToken] = useState(0);
  const [confirmOrderId, setConfirmOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchMyPurchases(controller.signal)
      .then((data) => {
        setOrders(data);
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

  async function handleConfirmDelivered() {
    if (!confirmOrderId) return;
    const targetId = confirmOrderId;
    setUpdatingId(targetId);

    try {
      const updated = await updateOrderStatus(targetId, "delivered");
      setOrders((prev) =>
        prev.map((ord) =>
          ord._id === targetId ? { ...ord, status: updated.status } : ord,
        ),
      );
      toast.add({
        title: "Order marked as delivered",
        description: "You can now leave a review for this order.",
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
      setUpdatingId(null);
      setConfirmOrderId(null);
    }
  }

  const filtered =
    activeTab === "all"
      ? orders
      : orders.filter((order) => order.status === activeTab);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Purchases
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track payments, confirm deliveries, download receipts, and review
          delivered items.
        </p>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeTab === tab.value;
          const count =
            tab.value === "all"
              ? orders.length
              : orders.filter((ord) => ord.status === tab.value).length;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-ink",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 text-[10px]",
                  active ? "bg-white/20 text-white" : "bg-muted text-foreground",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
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
            Could not load orders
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

      {status === "ready" && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/80 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-ink-soft text-ink">
            <PackageSearch className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-ink">
            No orders found
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {activeTab === "all"
              ? "When you purchase an item on Bechedaw.com, it will appear right here."
              : `You have no ${activeTab} orders right now.`}
          </p>
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "mt-6 h-10 rounded-xl px-5 font-semibold",
            )}
          >
            Explore Listings
          </Link>
        </div>
      )}

      {status === "ready" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Order & Item</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => (
                  <tr
                    key={order._id}
                    className="transition-colors hover:bg-surface-tinted/35"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {order.listingSnapshot?.image && (
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={order.listingSnapshot.image}
                              alt={order.listingSnapshot.title}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate font-semibold text-ink">
                            {order.listingSnapshot?.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            #{order._id.slice(-8).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-heading font-bold text-ink">
                      {formatBDT(order.amount)}
                    </td>
                    <td className="px-4 py-4">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {order.status === "shipped" && (
                          <Button
                            type="button"
                            variant="brand"
                            size="sm"
                            disabled={updatingId === order._id}
                            onClick={() => setConfirmOrderId(order._id)}
                            className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                          >
                            {updatingId === order._id ? (
                              <Loader2 className="animate-spin" />
                            ) : (
                              <CheckCircle2 />
                            )}
                            Delivered
                          </Button>
                        )}
                        {order.status === "delivered" && !order.hasReview && (
                          <Link
                            href={`/dashboard/user/orders/${order._id}#review`}
                            className={cn(
                              buttonVariants({ variant: "outline", size: "sm" }),
                              "h-8 rounded-lg border-brand/35 px-2.5 text-xs font-semibold text-brand hover:bg-brand-soft/60",
                            )}
                          >
                            <Star />
                            Review
                          </Link>
                        )}
                        <Link
                          href={`/dashboard/user/orders/${order._id}`}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "sm" }),
                            "h-8 rounded-lg px-2.5 text-xs font-semibold",
                          )}
                        >
                          <Eye />
                          Details
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AlertDialog
        open={Boolean(confirmOrderId)}
        onOpenChange={(open) => {
          if (!open) setConfirmOrderId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm order delivery?</AlertDialogTitle>
            <AlertDialogDescription>
              Only confirm once you have received the item in good condition.
              Afterwards you&apos;ll be able to leave a verified review.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(updatingId)}>
              Not yet
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(updatingId)}
              onClick={handleConfirmDelivered}
            >
              Yes, mark delivered
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
