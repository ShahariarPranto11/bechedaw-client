"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";
import {
  AlertCircle,
  CreditCard,
  RotateCcw,
  RotateCw,
  Wallet,
  XCircle,
} from "lucide-react";

import { PaymentStatusBadge } from "@/components/dashboard/order-status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAdminTransactions } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AdminTransactionsResponse } from "@/types/admin";
import type { OrderPaymentStatus } from "@/types/order";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
  { value: "pending", label: "Pending" },
] as const;

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function AdminTransactionsView() {
  const [data, setData] = useState<AdminTransactionsResponse | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [activeTab, setActiveTab] = useState<string>("all");
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminTransactions(undefined, controller.signal)
      .then((res) => {
        setData(res);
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

  if (status === "loading") {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    );
  }

  if (status === "error" || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
        <AlertCircle className="size-8 text-destructive" />
        <h2 className="mt-3 font-heading text-lg font-bold text-ink">
          Could not load transactions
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
    );
  }

  const { summary, transactions } = data;
  const filtered =
    activeTab === "all"
      ? transactions
      : transactions.filter((t) => t.status === activeTab);

  const cards = [
    {
      label: "Paid Volume",
      value: formatBDT(summary.paidRevenue),
      hint: `${summary.paidCount} successful`,
      icon: Wallet,
      accent: "bg-success-soft text-success",
    },
    {
      label: "Total Transactions",
      value: summary.totalCount,
      hint: "All gateways",
      icon: CreditCard,
      accent: "bg-ink-soft text-ink",
    },
    {
      label: "Refunded",
      value: formatBDT(summary.refundedAmount),
      hint: `${summary.refundedCount} refunded`,
      icon: RotateCcw,
      accent: "bg-brand-soft text-brand",
    },
    {
      label: "Failed Payments",
      value: summary.failedCount,
      hint: "Needs attention if high",
      icon: XCircle,
      accent: "bg-destructive/10 text-destructive",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Financial Ledger
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Transactions
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Server-verified payment records across Stripe and SSLCommerz.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, hint, icon: Icon, accent }) => (
          <div
            key={label}
            className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-surface"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                {label}
              </p>
              <p className="mt-2 font-heading text-2xl font-bold text-ink">
                {value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
            </div>
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                accent,
              )}
            >
              <Icon className="size-5" />
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeTab === tab.value;
          const count =
            tab.value === "all"
              ? transactions.length
              : transactions.filter((t) => t.status === tab.value).length;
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

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/80 px-6 py-16 text-center">
          <CreditCard className="size-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            No transactions recorded for this status.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Order / Parties</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((tx) => {
                  const orderObj =
                    typeof tx.orderId === "object" ? tx.orderId : null;
                  const buyerName = orderObj?.buyerId?.name || "Buyer";
                  const sellerName =
                    orderObj?.sellerId?.businessName ||
                    orderObj?.sellerId?.name ||
                    "Seller";
                  const badgeStatus: OrderPaymentStatus =
                    tx.status === "pending" ? "unpaid" : tx.status;

                  return (
                    <tr
                      key={tx._id}
                      className="transition-colors hover:bg-surface-tinted/35"
                    >
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-ink">
                        {tx.transactionId}
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <p className="max-w-[240px] truncate font-semibold text-ink">
                          {orderObj?.listingSnapshot?.title || "Marketplace Order"}
                        </p>
                        <p className="text-muted-foreground">
                          {buyerName} → {sellerName}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold uppercase text-muted-foreground">
                        {tx.method}
                      </td>
                      <td className="px-4 py-4 font-heading font-bold text-ink">
                        {formatBDT(tx.amount)}
                      </td>
                      <td className="px-4 py-4">
                        <PaymentStatusBadge status={badgeStatus} />
                      </td>
                      <td className="px-5 py-4 text-right text-xs text-muted-foreground">
                        {formatDate(tx.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
