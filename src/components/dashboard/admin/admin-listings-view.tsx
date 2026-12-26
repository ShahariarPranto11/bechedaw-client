"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "cn";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Package,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import {
  deleteAdminListing,
  fetchAdminListings,
  moderateAdminListing,
} from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Listing, ListingStatus } from "@/types/listing";

const STATUS_TABS: { value: ListingStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
];

export function AdminListingsView() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [activeTab, setActiveTab] = useState<ListingStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [retryToken, setRetryToken] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminListings({}, controller.signal)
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

  async function handleModerate(
    listing: Listing,
    updates: { status?: string; isFeatured?: boolean },
    successTitle: string,
  ) {
    setBusyId(listing._id);
    try {
      const updated = await moderateAdminListing(listing._id, updates);
      setListings((prev) =>
        prev.map((item) => (item._id === listing._id ? updated : item)),
      );
      toast.add({ title: successTitle, type: "success" });
    } catch (error) {
      toast.add({
        title: "Moderation failed",
        description:
          error instanceof Error ? error.message : "Could not update listing.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setBusyId(target._id);
    try {
      await deleteAdminListing(target._id);
      setListings((prev) => prev.filter((item) => item._id !== target._id));
      toast.add({
        title: "Listing removed",
        description: `"${target.title}" has been deleted.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Could not remove listing",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = listings.filter((item) => {
    const matchesStatus =
      activeTab === "all"
        ? true
        : activeTab === "approved"
          ? item.status === "approved" || item.status === "active"
          : item.status === activeTab;
    if (!matchesStatus) return false;
    if (!query) return true;
    const sellerName =
      typeof item.sellerId === "object" ? item.sellerId.name : "";
    return (
      item.title.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      sellerName.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Marketplace Moderation
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Manage Listings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve or reject pending listings, toggle featured spotlights, and
          remove inappropriate posts.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            placeholder="Search title, seller, city…"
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
            Could not load listings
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
          <Package className="size-8 text-muted-foreground" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            No listings found
          </h2>
        </div>
      )}

      {status === "ready" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Listing</th>
                  <th className="px-4 py-3.5">Seller</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((listing) => {
                  const categoryName =
                    typeof listing.categoryId === "object"
                      ? listing.categoryId.name
                      : "Category";
                  const sellerName =
                    typeof listing.sellerId === "object"
                      ? listing.sellerId.businessName || listing.sellerId.name
                      : "Seller";
                  const isLive =
                    listing.status === "approved" ||
                    listing.status === "active";

                  return (
                    <tr
                      key={listing._id}
                      className="transition-colors hover:bg-surface-tinted/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {listing.images?.[0] && (
                              <Image
                                src={listing.images[0]}
                                alt={listing.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[240px] truncate font-semibold text-ink">
                              {listing.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {categoryName} · {listing.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-ink">
                        {sellerName}
                      </td>
                      <td className="px-4 py-4 font-heading font-bold text-ink">
                        {formatBDT(listing.price)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ListingStatusBadge status={listing.status} />
                          {listing.isFeatured && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-brand/25 bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">
                              <Sparkles className="size-3" />
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {listing.status !== "approved" &&
                            listing.status !== "sold" && (
                              <Button
                                type="button"
                                variant="brand"
                                size="sm"
                                disabled={busyId === listing._id}
                                onClick={() =>
                                  handleModerate(
                                    listing,
                                    { status: "approved" },
                                    "Listing approved",
                                  )
                                }
                                className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                              >
                                <CheckCircle2 className="size-3.5" />
                                Approve
                              </Button>
                            )}
                          {listing.status === "pending" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={busyId === listing._id}
                              onClick={() =>
                                handleModerate(
                                  listing,
                                  { status: "rejected" },
                                  "Listing rejected",
                                )
                              }
                              className="h-8 rounded-lg border-destructive/25 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                            >
                              <XCircle className="size-3.5" />
                              Reject
                            </Button>
                          )}
                          {isLive && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={busyId === listing._id}
                              onClick={() =>
                                handleModerate(
                                  listing,
                                  { isFeatured: !listing.isFeatured },
                                  listing.isFeatured
                                    ? "Removed from featured"
                                    : "Marked as featured",
                                )
                              }
                              className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                            >
                              <Sparkles className="size-3.5" />
                              {listing.isFeatured ? "Unfeature" : "Feature"}
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busyId === listing._id}
                            onClick={() => setDeleteTarget(listing)}
                            className="h-8 rounded-lg border-destructive/25 px-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
                            aria-label="Remove listing"
                          >
                            {busyId === listing._id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="size-3.5" />
                            )}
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
            <AlertDialogTitle>Remove this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deleteTarget?.title}&rdquo; will be permanently deleted.
              Listings with active confirmed or shipped orders cannot be
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busyId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(busyId)}
              onClick={handleConfirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Yes, remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
