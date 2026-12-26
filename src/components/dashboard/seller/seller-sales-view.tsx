"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "cn";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  PackageSearch,
  RotateCw,
  Truck,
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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { fetchMySales, updateOrderStatus } from "@/lib/api";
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

interface PendingAction {
  orderId: string;
  title: string;
  nextStatus: "shipped" | "delivered";
}

export function SellerSalesView() {
  const [sales, setSales] = useState<Order[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [activeTab, setActiveTab] = useState<OrderStatus | "all">("all");
  const [retryToken, setRetryToken] = useState(0);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchMySales(controller.signal)
      .then((data) => {
        setSales(data);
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

  async function handleConfirmStatusChange() {
    if (!pendingAction) return;
    const { orderId, nextStatus } = pendingAction;
    setUpdatingId(orderId);

    try {
      const updated = await updateOrderStatus(orderId, nextStatus);
      setSales((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: updated.status } : order,
        ),
      );
      toast.add({
        title:
          nextStatus === "shipped"
            ? "Order marked as shipped"
            : "Order marked as delivered",
        description:
          nextStatus === "shipped"
            ? "The buyer can now track shipment and confirm delivery."
            : "The order has been completed.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Status update failed",
        description:
          error instanceof Error ? error.message : "Could not update order.",
        type: "error",
      });
    } finally {
      setUpdatingId(null);
      setPendingAction(null);
    }
  }

  const filtered =
    activeTab === "all"
      ? sales
      : sales.filter((order) => order.status === activeTab);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Fulfillment
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          My Sales
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review buyer orders, check verified payments, and update shipping
          status.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeTab === tab.value;
          const count =
            tab.value === "all"
              ? sales.length
              : sales.filter((ord) => ord.status === tab.value).length;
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
            Could not load your sales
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
            No sales orders found
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {activeTab === "all"
              ? "When buyers purchase your approved listings, their orders will appear here."
              : `You have no ${activeTab} sales orders right now.`}
          </p>
        </div>
      )}

      {status === "ready" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Order & Listing</th>
                  <th className="px-4 py-3.5">Buyer & Shipping</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => {
                  const buyerName =
                    typeof order.buyerId === "object"
                      ? order.buyerId.name
                      : order.shippingAddress?.fullName || "Buyer";
                  const buyerContact =
                    order.shippingAddress?.phone ||
                    (typeof order.buyerId === "object"
                      ? order.buyerId.email
                      : "") ||
                    "";
                  const shipLine = [
                    order.shippingAddress?.area,
                    order.shippingAddress?.city,
                  ]
                    .filter(Boolean)
                    .join(", ");

                  return (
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
                            <p className="max-w-[230px] truncate font-semibold text-ink">
                              {order.listingSnapshot?.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                              #{order._id.slice(-8).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-ink">{buyerName}</p>
                        {buyerContact && (
                          <p className="text-xs text-muted-foreground">
                            {buyerContact}
                          </p>
                        )}
                        {shipLine && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3 shrink-0" />
                            {shipLine}
                          </p>
                        )}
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
                      <td className="px-5 py-4 text-right">
                        {order.status === "confirmed" && (
                          <Button
                            type="button"
                            variant="brand"
                            size="sm"
                            disabled={updatingId === order._id}
                            onClick={() =>
                              setPendingAction({
                                orderId: order._id,
                                title: order.listingSnapshot?.title || "Order",
                                nextStatus: "shipped",
                              })
                            }
                            className="h-8 rounded-lg px-3 text-xs font-semibold"
                          >
                            {updatingId === order._id ? (
                              <Loader2 className="animate-spin" />
                            ) : (
                              <Truck />
                            )}
                            Mark Shipped
                          </Button>
                        )}
                        {order.status === "shipped" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={updatingId === order._id}
                            onClick={() =>
                              setPendingAction({
                                orderId: order._id,
                                title: order.listingSnapshot?.title || "Order",
                                nextStatus: "delivered",
                              })
                            }
                            className="h-8 rounded-lg border-success/35 px-3 text-xs font-semibold text-success hover:bg-success-soft/60"
                          >
                            {updatingId === order._id ? (
                              <Loader2 className="animate-spin" />
                            ) : (
                              <CheckCircle2 />
                            )}
                            Mark Delivered
                          </Button>
                        )}
                        {order.status !== "confirmed" &&
                          order.status !== "shipped" && (
                            <span className="text-xs text-muted-foreground">
                              {order.status === "pending"
                                ? "Awaiting payment"
                                : "—"}
                            </span>
                          )}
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
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingAction?.nextStatus === "shipped"
                ? "Mark order as shipped?"
                : "Mark order as delivered?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction?.nextStatus === "shipped"
                ? `Confirm that "${pendingAction?.title}" has been handed off to courier or dispatched to the buyer.`
                : `Confirm that "${pendingAction?.title}" has been delivered to the buyer.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(updatingId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(updatingId)}
              onClick={handleConfirmStatusChange}
            >
              {pendingAction?.nextStatus === "shipped"
                ? "Yes, mark shipped"
                : "Yes, mark delivered"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
