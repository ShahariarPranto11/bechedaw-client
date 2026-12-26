"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  AlertCircle,
  ArrowRight,
  Package,
  RotateCw,
  ShieldAlert,
  ShoppingBag,
  Store,
  Users,
  Wallet,
} from "lucide-react";

import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/order-status-badge";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAdminAnalytics } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AdminAnalyticsData } from "@/types/admin";

const revenueChartConfig: ChartConfig = {
  revenue: {
    label: "Revenue (BDT)",
    color: "var(--chart-1)",
  },
};

const categoryChartConfig: ChartConfig = {
  listings: {
    label: "Listings",
    color: "var(--chart-2)",
  },
};

const sellerChartConfig: ChartConfig = {
  count: {
    label: "Sellers",
    color: "var(--chart-3)",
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

export function AdminOverview() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminAnalytics(controller.signal)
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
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
          Could not load platform analytics
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Verify your admin session and API server connection, then try again.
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

  const {
    summary,
    monthlyTrends,
    popularCategories,
    sellerApprovalBreakdown,
    recentOrders,
  } = data;

  const kpis = [
    {
      label: "Total Revenue",
      value: formatBDT(summary.totalRevenue),
      hint: `${summary.paidOrders} paid orders`,
      icon: Wallet,
      accent: "bg-brand-soft text-brand",
    },
    {
      label: "Total Users",
      value: summary.totalUsers,
      hint: `${summary.bannedUsers} banned`,
      icon: Users,
      accent: "bg-ink-soft text-ink",
    },
    {
      label: "Sellers",
      value: summary.totalSellers,
      hint: `${summary.approvedSellers} approved · ${summary.pendingSellers} pending`,
      icon: Store,
      accent: "bg-success-soft text-success",
    },
    {
      label: "Listings",
      value: summary.totalListings,
      hint: `${summary.activeListings} live · ${summary.pendingListings} pending`,
      icon: Package,
      accent: "bg-brand-soft text-brand",
    },
    {
      label: "Total Orders",
      value: summary.totalOrders,
      hint: `${summary.soldListings} sold · ${summary.totalReviews} reviews`,
      icon: ShoppingBag,
      accent: "bg-ink-soft text-ink",
    },
  ];

  const monthlyChartData = monthlyTrends.map((point) => ({
    ...point,
    label: formatMonthLabel(point.month),
  }));

  const sellerChartData = sellerApprovalBreakdown.map((item) => ({
    label: item.status.charAt(0).toUpperCase() + item.status.slice(1),
    count: item.count,
  }));

  const pendingSellerTasks =
    summary.pendingSellers + summary.pendingApplications;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Platform Oversight
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live marketplace KPIs, aggregation charts, and pending moderation
            queues.
          </p>
        </div>
      </div>

      {/* Attention Banner when moderation queues are non-empty */}
      {(pendingSellerTasks > 0 || summary.pendingListings > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand/25 bg-brand-soft/55 px-5 py-3.5 text-sm">
          <div className="flex items-center gap-2.5 text-ink">
            <ShieldAlert className="size-4 shrink-0 text-brand" />
            <span>
              Pending moderation:{" "}
              <strong>{summary.pendingListings} listing(s)</strong> and{" "}
              <strong>{pendingSellerTasks} seller review(s)</strong> awaiting
              action.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            {summary.pendingListings > 0 && (
              <Link
                href="/dashboard/admin/listings"
                className="inline-flex items-center gap-1 text-brand hover:underline"
              >
                Review listings
                <ArrowRight className="size-3.5" />
              </Link>
            )}
            {pendingSellerTasks > 0 && (
              <Link
                href="/dashboard/admin/sellers"
                className="inline-flex items-center gap-1 text-brand hover:underline"
              >
                Review sellers
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map(({ label, value, hint, icon: Icon, accent }) => (
          <div
            key={label}
            className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-surface"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                {label}
              </p>
              <p className="mt-2 truncate font-heading text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
            </div>
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-xl",
                accent,
              )}
            >
              <Icon className="size-4" />
            </span>
          </div>
        ))}
      </div>

      {/* Aggregation Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6">
          <h2 className="font-heading text-lg font-bold text-ink">
            Monthly Revenue Trend
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Verified paid order revenue across the last 6 months (BDT)
          </p>

          {monthlyChartData.length === 0 ? (
            <div className="mt-6 flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-6 text-center text-sm text-muted-foreground">
              No monthly activity recorded yet.
            </div>
          ) : (
            <ChartContainer
              config={revenueChartConfig}
              className="mt-5 h-60 w-full"
            >
              <BarChart data={monthlyChartData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={56} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={8} />
              </BarChart>
            </ChartContainer>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6">
          <h2 className="font-heading text-lg font-bold text-ink">
            Popular Categories
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Top categories by total listings (MongoDB $lookup aggregation)
          </p>

          {popularCategories.length === 0 ? (
            <div className="mt-6 flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-6 text-center text-sm text-muted-foreground">
              No categorized listings yet.
            </div>
          ) : (
            <ChartContainer
              config={categoryChartConfig}
              className="mt-5 h-60 w-full"
            >
              <BarChart data={popularCategories} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="category" tickLine={false} axisLine={false} />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="listings"
                  fill="var(--color-listings)"
                  radius={8}
                />
              </BarChart>
            </ChartContainer>
          )}
        </div>
      </div>

      {/* Seller Approval Chart & Recent Platform Orders */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">
                Seller Approval Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Status distribution across registered sellers
              </p>
            </div>
            <Link
              href="/dashboard/admin/sellers"
              className="text-xs font-semibold text-brand hover:underline"
            >
              Manage
            </Link>
          </div>

          <ChartContainer
            config={sellerChartConfig}
            className="mt-5 h-56 w-full"
          >
            <BarChart data={sellerChartData} accessibilityLayer>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={32}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={8} />
            </BarChart>
          </ChartContainer>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-ink">
              Recent Platform Orders
            </h2>
            <Link
              href="/dashboard/admin/orders"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all orders
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-border bg-surface-tinted/40 p-6 text-center text-sm text-muted-foreground">
              No orders have been placed on the platform yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {recentOrders.map((order) => {
                const buyerName =
                  typeof order.buyerId === "object"
                    ? order.buyerId.name
                    : order.shippingAddress?.fullName || "Buyer";
                const sellerName =
                  typeof order.sellerId === "object"
                    ? order.sellerId.businessName || order.sellerId.name
                    : "Seller";
                return (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {order.listingSnapshot?.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {buyerName} → {sellerName} · #
                        {order._id.slice(-6).toUpperCase()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <PaymentStatusBadge status={order.paymentStatus} />
                      <OrderStatusBadge status={order.status} />
                      <span className="min-w-20 text-right font-heading text-sm font-bold text-ink">
                        {formatBDT(order.amount)}
                      </span>
                    </div>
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
