"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import {
  AlertCircle,
  Eye,
  ExternalLink,
  Loader2,
  PackagePlus,
  Pencil,
  PlusCircle,
  RotateCw,
  Trash2,
} from "lucide-react";

import { ListingStatusBadge } from "@/components/dashboard/order-status-badge";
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
import { deleteListing, fetchMyListings } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Listing, ListingStatus } from "@/types/listing";

const STATUS_TABS: { value: ListingStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
];

function formatShortDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getCategoryName(listing: Listing) {
  if (listing.categoryName) return listing.categoryName;
  if (typeof listing.categoryId === "object" && listing.categoryId?.name) {
    return listing.categoryId.name;
  }
  return "Uncategorized";
}

export function SellerListingsView() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [activeTab, setActiveTab] = useState<ListingStatus | "all">("all");
  const [retryToken, setRetryToken] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchMyListings(undefined, controller.signal)
      .then((data) => {
        setListings(data);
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

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeletingId(target._id);

    try {
      await deleteListing(target._id);
      setListings((prev) => prev.filter((item) => item._id !== target._id));
      toast.add({
        title: "Listing deleted",
        description: `"${target.title}" has been removed.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Could not delete listing",
        description:
          error instanceof Error
            ? error.message
            : "Please try again in a moment.",
        type: "error",
      });
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  }

  const filtered =
    activeTab === "all"
      ? listings
      : activeTab === "approved"
        ? listings.filter(
            (item) => item.status === "approved" || item.status === "active",
          )
        : listings.filter((item) => item.status === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Inventory
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, and track the moderation status of your items.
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

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeTab === tab.value;
          const count =
            tab.value === "all"
              ? listings.length
              : tab.value === "approved"
                ? listings.filter(
                    (l) => l.status === "approved" || l.status === "active",
                  ).length
                : listings.filter((l) => l.status === tab.value).length;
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
            <Skeleton key={idx} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
          <AlertCircle className="size-8 text-destructive" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            Could not load your listings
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
          <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <PackagePlus className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-ink">
            {activeTab === "all"
              ? "No listings yet"
              : `No ${activeTab} listings`}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {activeTab === "all"
              ? "Post your first pre-owned item to start reaching buyers across Bangladesh."
              : "Items matching this status will appear here."}
          </p>
          {activeTab === "all" && (
            <Link
              href="/dashboard/seller/listings/create"
              className={cn(
                buttonVariants({ variant: "brand", size: "lg" }),
                "mt-6 h-10 rounded-xl px-5 font-semibold",
              )}
            >
              <PlusCircle className="size-4" />
              Create Your First Listing
            </Link>
          )}
        </div>
      )}

      {status === "ready" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Listing</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Views</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((listing) => {
                  const isLive =
                    listing.status === "approved" ||
                    listing.status === "active";
                  const isSold = listing.status === "sold";
                  return (
                    <tr
                      key={listing._id}
                      className="transition-colors hover:bg-surface-tinted/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {listing.images?.[0] ? (
                              <Image
                                src={listing.images[0]}
                                alt={listing.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[260px] truncate font-semibold text-ink">
                              {listing.title}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {getCategoryName(listing)} · {listing.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-heading font-bold text-ink">
                        {formatBDT(listing.price)}
                      </td>
                      <td className="px-4 py-4">
                        <ListingStatusBadge status={listing.status} />
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                          <Eye className="size-3.5" />
                          {listing.views ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">
                        {formatShortDate(listing.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {isLive && (
                            <Link
                              href={`/listings/${listing._id}`}
                              className={cn(
                                buttonVariants({ variant: "ghost", size: "sm" }),
                                "h-8 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:text-ink",
                              )}
                              title="View public listing"
                            >
                              <ExternalLink className="size-3.5" />
                              View
                            </Link>
                          )}
                          {!isSold && (
                            <Link
                              href={`/dashboard/seller/listings/${listing._id}/edit`}
                              className={cn(
                                buttonVariants({ variant: "outline", size: "sm" }),
                                "h-8 rounded-lg px-2.5 text-xs font-semibold",
                              )}
                            >
                              <Pencil className="size-3.5" />
                              Edit
                            </Link>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={deletingId === listing._id}
                            onClick={() => setDeleteTarget(listing)}
                            className="h-8 rounded-lg border-destructive/25 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            {deletingId === listing._id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="size-3.5" />
                            )}
                            Delete
                          </Button>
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
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deleteTarget?.title}&rdquo; will be permanently removed
              from Bechedaw.com. Listings with active confirmed or shipped
              orders cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(deletingId)}
              onClick={handleConfirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Yes, delete listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
