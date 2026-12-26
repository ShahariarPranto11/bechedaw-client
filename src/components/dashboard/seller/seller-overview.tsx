"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  AlertCircle,
  Eye,
  PackageCheck,
  PlusCircle,
  RotateCw,
  ShoppingBag,
  Store,
  Truck,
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
import { fetchSellerAnalytics } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { SellerAnalyticsData } from "@/types/analytics";

const revenueChartConfig: ChartConfig = {
  revenue: {
    label: "Revenue (BDT)",
    color: "var(--chart-1)",
  },
};

const categoryChartConfig: ChartConfig = {
  revenue: {
    label: "Revenue (BDT)",
    color: "var(--chart-2)",
  },
};

const listingStatusChartConfig: ChartConfig = {
  count: {
    label: "Listings",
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

export function SellerOverview() {
  const [data, setData] = useState<SellerAnalyticsData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchSellerAnalytics(controller.signal)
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
          Could not load seller analytics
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

  const {
    summary,
    monthlyRevenue,
    revenueByCategory,
    listingStatusBreakdown,
    recentOrders,
  } = data;

  const kpis = [
    {
      label: "Total Sales Revenue",
      value: formatBDT(summary.totalRevenue),
      hint: `${summary.paidOrders} paid order${summary.paidOrders === 1 ? "" : "s"}`,
      icon: Wallet,
      accent: "bg-brand-soft text-brand",
    },
    {
      label: "Active Listings",
      value: summary.activeListings,
      hint: `${summary.pendingListings} pending · ${summary.soldListings} sold`,
      icon: Store,
      accent: "bg-success-soft text-success",
    },
    {
      label: "Orders Received",
      value: summary.totalOrders,
      hint: `${summary.deliveredOrders} delivered`,
      icon: ShoppingBag,
      accent: "bg-ink-soft text-ink",
    },
    {
      label: "Pending Shipments",
      value: summary.pendingShipments,
      hint: `${summary.totalViews.toLocaleString()} total views`,
      icon: Truck,
      accent:
        summary.pendingShipments > 0
          ? "bg-brand-soft text-brand"
          : "bg-muted text-muted-foreground",
    },
  ];

  const monthlyChartData = monthlyRevenue.map((point) => ({
    ...point,
    label: formatMonthLabel(point.month),
  }));

  const hasCategoryRevenue = revenueByCategory.length > 0;
  const listingStatusChartData = listingStatusBreakdown.map((point) => ({
    label: point.status.charAt(0).toUpperCase() + point.status.slice(1),
    count: point.count,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Seller Studio
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Seller Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor your listings, revenue trends, and orders waiting to ship.
          </p>
        </div>
        <Link
          href="/dashboard/seller/listings/create"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "h-10 w-fit rounded-xl px-5 font-semibold",
          )}
        >
          <PlusCircle className="size-4" />
          Create Listing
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

      {/* Charts (MongoDB Aggregation) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6">
          <h2 className="font-heading text-lg font-bold text-ink">
            Monthly Sales Revenue
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Verified paid orders over the last 6 months (BDT)
          </p>

          {monthlyChartData.length === 0 ? (
            <div className="mt-6 flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-6 text-center text-sm text-muted-foreground">
              No paid sales yet. Completed buyer payments will appear here.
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
            {hasCategoryRevenue ? "Revenue by Category" : "Listings by Status"}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {hasCategoryRevenue
              ? "Aggregated sales breakdown across your categories (BDT)"
              : "Current distribution of your marketplace inventory"}
          </p>

          {hasCategoryRevenue ? (
            <ChartContainer
              config={categoryChartConfig}
              className="mt-5 h-60 w-full"
            >
              <BarChart data={revenueByCategory} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="category" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={56} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={8} />
              </BarChart>
            </ChartContainer>
          ) : listingStatusChartData.length === 0 ? (
            <div className="mt-6 flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-6 text-center text-sm text-muted-foreground">
              Create your first listing to track inventory performance.
            </div>
          ) : (
            <ChartContainer
              config={listingStatusChartConfig}
              className="mt-5 h-60 w-full"
            >
              <BarChart data={listingStatusChartData} accessibilityLayer>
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

      {/* Recent Sales & Inventory Snapshot */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6 xl:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-ink">
              Recent Sales Orders
            </h2>
            <Link
              href="/dashboard/seller/sales"
              className="text-xs font-semibold text-brand hover:underline"
            >
              Manage all sales
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-border bg-surface-tinted/40 p-6 text-center text-sm text-muted-foreground">
              You haven&apos;t received any orders yet. Publish listings to
              start selling.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {recentOrders.map((order) => {
                const buyerName =
                  typeof order.buyerId === "object"
                    ? order.buyerId.name
                    : order.shippingAddress?.fullName || "Buyer";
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
                        Buyer: {buyerName} · #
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

        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-border bg-card p-5 shadow-surface sm:p-6 xl:col-span-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-ink">
              Inventory Summary
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Breakdown across {summary.totalListings} total listing
              {summary.totalListings === 1 ? "" : "s"}
            </p>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-surface-tinted/50 px-3.5 py-2.5">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <PackageCheck className="size-4 text-success" />
                  Approved / Live
                </dt>
                <dd className="font-heading font-bold text-ink">
                  {summary.activeListings}
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-tinted/50 px-3.5 py-2.5">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Store className="size-4 text-brand" />
                  Pending Review
                </dt>
                <dd className="font-heading font-bold text-ink">
                  {summary.pendingListings}
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-tinted/50 px-3.5 py-2.5">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <ShoppingBag className="size-4 text-ink" />
                  Sold Items
                </dt>
                <dd className="font-heading font-bold text-ink">
                  {summary.soldListings}
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-tinted/50 px-3.5 py-2.5">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Eye className="size-4 text-muted-foreground" />
                  Total Listing Views
                </dt>
                <dd className="font-heading font-bold text-ink">
                  {summary.totalViews.toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>

          <Link
            href="/dashboard/seller/listings"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 w-full rounded-xl font-semibold",
            )}
          >
            Manage My Listings
          </Link>
        </div>
      </div>
    </div>
  );
}
