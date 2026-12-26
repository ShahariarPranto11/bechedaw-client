"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  AlertCircle,
  ArrowRight,
  Heart,
  Package,
  RotateCw,
  Star,
  Wallet,
} from "lucide-react";

import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/order-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchUserAnalytics } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { UserAnalyticsData } from "@/types/analytics";

const spendChartConfig: ChartConfig = {
  spent: {
    label: "Spent (BDT)",
    color: "var(--chart-1)",
  },
};

const statusChartConfig: ChartConfig = {
  count: {
    label: "Orders",
    color: "var(--chart-2)",
  },
};

function formatMonthLabel(raw: string) {
  const [year, month] = raw.split("-").map(Number);
  if (!year || !month) return raw;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "2-digit",
  }).format(new Date(year, month - 1, 1));
}

export function UserOverview() {
  const [data, setData] = useState<UserAnalyticsData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchUserAnalytics(controller.signal)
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
            <Skeleton key={idx} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  if (status === "error" || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold text-ink">
          Could not load your dashboard analytics
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Please check that the API server is running and try again.
        </p>
        <Button
          type="button"
          variant="brand"
          size="lg"
          onClick={() => {
            setStatus("loading");
            setRetryToken((prev) => prev + 1);
          }}
          className="mt-6 h-10 rounded-xl px-5 font-semibold"
        >
          <RotateCw className="size-4" />
          Try Again
        </Button>
      </div>
    );
  }

  const { summary, monthlySpending, statusBreakdown, recentOrders, recentReviews } =
    data;

  const kpis = [
    {
      label: "Total Orders",
      value: summary.totalOrders,
      hint: `${summary.deliveredOrders} delivered`,
      icon: Package,
      accent: "bg-ink-soft text-ink",
    },
    {
      label: "Total Spent",
      value: formatBDT(summary.totalSpent),
      hint: `${summary.paidOrders} paid order${summary.paidOrders === 1 ? "" : "s"}`,
      icon: Wallet,
      accent: "bg-brand-soft text-brand",
    },
    {
      label: "Wishlist Saved",
      value: summary.wishlistCount,
      hint: "Saved listings",
      icon: Heart,
      accent: "bg-destructive/10 text-destructive",
    },
    {
      label: "Reviews Written",
      value: summary.totalReviews,
      hint: "Verified feedback",
      icon: Star,
      accent: "bg-success-soft text-success",
    },
  ];

  const monthlyChartData = monthlySpending.map((point) => ({
    ...point,
    label: formatMonthLabel(point.month),
  }));

  const statusChartData = statusBreakdown.map((point) => ({
    label: point.status.charAt(0).toUpperCase() + point.status.slice(1),
    count: point.count,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Overview
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Buyer Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your spending, orders, wishlist items, and submitted reviews.
          </p>
        </div>
        <Link
          href="/listings"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "h-10 w-fit rounded-xl px-5 font-semibold",
          )}
        >
          Browse Listings
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, hint, icon: Icon, accent }) => (
          <div
            key={label}
            className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-surface"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                {label}
              </p>
              <p className="mt-2 truncate font-heading text-2xl font-bold tracking-tight text-ink">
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

      {/* Analytics Charts (MongoDB Aggregation) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6">
          <h2 className="font-heading text-lg font-bold text-ink">
            Monthly Spending
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Verified paid orders over the last 6 months (BDT)
          </p>

          {monthlyChartData.length === 0 ? (
            <div className="mt-6 flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-6 text-center text-sm text-muted-foreground">
              No paid orders yet. Once you complete a purchase, monthly spending
              appears here.
            </div>
          ) : (
            <ChartContainer config={spendChartConfig} className="mt-5 h-60 w-full">
              <BarChart data={monthlyChartData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={52} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="spent" fill="var(--color-spent)" radius={8} />
              </BarChart>
            </ChartContainer>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6">
          <h2 className="font-heading text-lg font-bold text-ink">
            Orders by Status
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Aggregated breakdown across all your purchases
          </p>

          {statusChartData.length === 0 ? (
            <div className="mt-6 flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-6 text-center text-sm text-muted-foreground">
              Place your first order to see order lifecycle statistics.
            </div>
          ) : (
            <ChartContainer config={statusChartConfig} className="mt-5 h-60 w-full">
              <BarChart data={statusChartData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={8} />
              </BarChart>
            </ChartContainer>
          )}
        </div>
      </div>

      {/* Recent Orders & Recent Reviews */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-ink">
              Recent Orders
            </h2>
            <Link
              href="/dashboard/user/orders"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-border bg-surface-tinted/40 p-6 text-center text-sm text-muted-foreground">
              You haven&apos;t placed any orders yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {recentOrders.map((order) => (
                <Link
                  key={order._id}
                  href={`/dashboard/user/orders/${order._id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 transition-colors hover:bg-surface-tinted/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {order.listingSnapshot?.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Order #{order._id.slice(-6).toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <OrderStatusBadge status={order.status} />
                    <span className="min-w-20 text-right font-heading text-sm font-bold text-ink">
                      {formatBDT(order.amount)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-ink">
              Recent Reviews
            </h2>
            <Link
              href="/dashboard/user/reviews"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all
            </Link>
          </div>

          {recentReviews.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-border bg-surface-tinted/40 p-6 text-center text-sm text-muted-foreground">
              Delivered orders can be reviewed once to help other buyers.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {recentReviews.map((review) => {
                const listingTitle =
                  typeof review.listingId === "object"
                    ? review.listingId.title
                    : "Listing";
                return (
                  <div
                    key={review._id}
                    className="rounded-2xl border border-border bg-surface-tinted/45 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-ink">
                        {listingTitle}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
                        <Star className="size-3 fill-brand text-brand" />
                        {review.rating}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
