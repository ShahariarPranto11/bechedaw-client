"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  AlertCircle,
  Eye,
  Loader2,
  PackageSearch,
  RotateCcw,
  RotateCw,
  Search,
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { fetchAdminOrders, updateOrderStatus } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Order, OrderStatus } from "@/types/order";

const STATUS_TABS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [activeTab, setActiveTab] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [retryToken, setRetryToken] = useState(0);
  const [refundTarget, setRefundTarget] = useState<Order | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminOrders({}, controller.signal)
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

  async function handleConfirmRefund() {
    if (!refundTarget) return;
    const target = refundTarget;
    setBusyId(target._id);
    try {
      await updateOrderStatus(target._id, "refunded");
      setOrders((prev) =>
        prev.map((o) =>
          o._id === target._id
            ? { ...o, status: "refunded", paymentStatus: "refunded" }
            : o,
        ),
      );
      toast.add({
        title: "Order refunded",
        description: `Order #${target._id.slice(-8).toUpperCase()} has been marked as refunded.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Refund failed",
        description:
          error instanceof Error ? error.message : "Could not refund order.",
        type: "error",
      });
    } finally {
      setBusyId(null);
      setRefundTarget(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = orders.filter((order) => {
    if (activeTab !== "all" && order.status !== activeTab) return false;
    if (!query) return true;
    const buyer =
      typeof order.buyerId === "object"
        ? `${order.buyerId.name} ${order.buyerId.email ?? ""}`
        : "";
    const seller =
      typeof order.sellerId === "object"
        ? `${order.sellerId.name} ${order.sellerId.businessName ?? ""}`
        : "";
    return (
      order._id.toLowerCase().includes(query) ||
      (order.listingSnapshot?.title ?? "").toLowerCase().includes(query) ||
      buyer.toLowerCase().includes(query) ||
      seller.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Order Oversight
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Manage Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor every marketplace order, inspect details, and issue refunds
          when needed.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.value;
            const count =
              tab.value === "all"
                ? orders.length
                : orders.filter((o) => o.status === tab.value).length;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-brand bg-brand text-brand-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-ink",
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[10px]",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-muted text-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Order ID, buyer, seller…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl bg-card pl-9 text-sm"
          />
        </div>
      </div>

      {status === "loading" && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 w-full rounded-2xl" />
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
          <PackageSearch className="size-8 text-muted-foreground" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            No matching orders
          </h2>
        </div>
      )}

      {status === "ready" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Order & Item</th>
                  <th className="px-4 py-3.5">Buyer → Seller</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => {
                  const buyerName =
                    typeof order.buyerId === "object"
                      ? order.buyerId.name
                      : order.shippingAddress?.fullName || "Buyer";
                  const sellerName =
                    typeof order.sellerId === "object"
                      ? order.sellerId.businessName || order.sellerId.name
                      : "Seller";
                  const canRefund =
                    order.paymentStatus === "paid" &&
                    order.status !== "refunded";

                  return (
                    <tr
                      key={order._id}
                      className="transition-colors hover:bg-surface-tinted/35"
                    >
                      <td className="px-5 py-4">
                        <p className="max-w-[230px] truncate font-semibold text-ink">
                          {order.listingSnapshot?.title}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          #{order._id.slice(-8).toUpperCase()}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <p className="font-semibold text-ink">{buyerName}</p>
                        <p className="text-muted-foreground">→ {sellerName}</p>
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
                          <Link
                            href={`/dashboard/user/orders/${order._id}`}
                            className={cn(
                              buttonVariants({ variant: "outline", size: "sm" }),
                              "h-8 rounded-lg px-2.5 text-xs font-semibold",
                            )}
                          >
                            <Eye className="size-3.5" />
                            Details
                          </Link>
                          {canRefund && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={busyId === order._id}
                              onClick={() => setRefundTarget(order)}
                              className="h-8 rounded-lg border-destructive/25 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                            >
                              {busyId === order._id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <RotateCcw className="size-3.5" />
                              )}
                              Refund
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AlertDialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => {
          if (!open) setRefundTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark this order as refunded?</AlertDialogTitle>
            <AlertDialogDescription>
              Order #{refundTarget?._id.slice(-8).toUpperCase()} (
              {refundTarget ? formatBDT(refundTarget.amount) : ""}) will be
              marked refunded, its payment record updated, and the listing
              reopened if previously sold.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busyId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(busyId)}
              onClick={handleConfirmRefund}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Confirm Refund
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
