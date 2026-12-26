"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  FileText,
  Loader2,
  RotateCw,
  Store,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import {
  fetchAdminSellers,
  reviewSellerApplication,
  toggleAdminUserBan,
  updateAdminSellerStatus,
} from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type {
  AdminSellerApplication,
  AdminSellerRecord,
} from "@/types/admin";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
] as const;

export function AdminSellersView() {
  const [sellers, setSellers] = useState<AdminSellerRecord[]>([]);
  const [applications, setApplications] = useState<AdminSellerApplication[]>(
    [],
  );
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [sellerTab, setSellerTab] = useState<string>("all");
  const [retryToken, setRetryToken] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminSellers(undefined, controller.signal)
      .then((res) => {
        setSellers(res.sellers);
        setApplications(res.applications);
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

  async function handleApplicationDecision(
    app: AdminSellerApplication,
    decision: "approved" | "rejected",
  ) {
    setBusyId(app._id);
    try {
      await reviewSellerApplication(app._id, decision);
      toast.add({
        title:
          decision === "approved"
            ? "Seller application approved"
            : "Seller application rejected",
        description:
          decision === "approved"
            ? `${app.businessName} is now an approved seller.`
            : "The applicant remains a buyer.",
        type: "success",
      });
      setRetryToken((prev) => prev + 1);
    } catch (error) {
      toast.add({
        title: "Review failed",
        description:
          error instanceof Error ? error.message : "Could not update status.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSellerStatus(
    seller: AdminSellerRecord,
    nextStatus: "approved" | "rejected",
  ) {
    setBusyId(seller._id);
    try {
      await updateAdminSellerStatus(seller._id, nextStatus);
      setSellers((prev) =>
        prev.map((s) =>
          s._id === seller._id ? { ...s, sellerStatus: nextStatus } : s,
        ),
      );
      toast.add({
        title: `Seller ${nextStatus}`,
        description: `${seller.businessName || seller.name} updated to ${nextStatus}.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Update failed",
        description:
          error instanceof Error ? error.message : "Could not update seller.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleBan(seller: AdminSellerRecord) {
    setBusyId(seller._id);
    try {
      const updated = await toggleAdminUserBan(seller._id, !seller.isBanned);
      setSellers((prev) =>
        prev.map((s) =>
          s._id === seller._id ? { ...s, isBanned: updated.isBanned } : s,
        ),
      );
      toast.add({
        title: updated.isBanned ? "Seller suspended" : "Seller restored",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Action failed",
        description:
          error instanceof Error ? error.message : "Could not update seller.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  }

  const pendingApps = applications.filter((a) => a.status === "pending");
  const filteredSellers =
    sellerTab === "all"
      ? sellers
      : sellers.filter((s) => s.sellerStatus === sellerTab);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Seller Verification
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Manage Sellers & Applications
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review upgrade applications, approve or reject pending seller
          accounts, and inspect seller sales performance.
        </p>
      </div>

      {status === "loading" && (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
          <AlertCircle className="size-8 text-destructive" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            Could not load seller data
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

      {status === "ready" && (
        <>
          {/* Pending Upgrade Applications */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-ink">
                Seller Upgrade Applications ({pendingApps.length} pending)
              </h2>
            </div>

            {applications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/70 px-6 py-10 text-center text-sm text-muted-foreground">
                No seller upgrade applications have been submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {applications.map((app) => {
                  const applicant =
                    typeof app.userId === "object" ? app.userId : null;
                  return (
                    <div
                      key={app._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-surface"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-heading text-base font-bold text-ink">
                              {app.businessName}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {applicant?.name || "User"} ·{" "}
                              {applicant?.email || ""}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize",
                              app.status === "approved"
                                ? "border-success/25 bg-success-soft text-success"
                                : app.status === "rejected"
                                  ? "border-destructive/20 bg-destructive/10 text-destructive"
                                  : "border-brand/25 bg-brand-soft text-brand",
                            )}
                          >
                            {app.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {app.businessDescription}
                        </p>
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink">
                          <FileText className="size-3.5 text-brand" />
                          NID / Document:{" "}
                          <span className="font-mono text-muted-foreground">
                            {app.nidOrDocument}
                          </span>
                        </p>
                      </div>

                      {app.status === "pending" && (
                        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3.5">
                          <Button
                            type="button"
                            variant="brand"
                            size="sm"
                            disabled={busyId === app._id}
                            onClick={() =>
                              handleApplicationDecision(app, "approved")
                            }
                            className="h-8 rounded-lg px-3 text-xs font-semibold"
                          >
                            {busyId === app._id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="size-3.5" />
                            )}
                            Approve
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busyId === app._id}
                            onClick={() =>
                              handleApplicationDecision(app, "rejected")
                            }
                            className="h-8 rounded-lg border-destructive/25 px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                          >
                            <XCircle className="size-3.5" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Registered Sellers Table */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold text-ink">
                Registered Seller Accounts
              </h2>
              <div className="flex flex-wrap gap-2">
                {STATUS_TABS.map((tab) => {
                  const active = sellerTab === tab.value;
                  const count =
                    tab.value === "all"
                      ? sellers.length
                      : sellers.filter((s) => s.sellerStatus === tab.value)
                          .length;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setSellerTab(tab.value)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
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
            </div>

            {filteredSellers.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/80 px-6 py-12 text-center">
                <Store className="size-7 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No sellers match this filter.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[840px] text-left text-sm">
                    <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3.5">Seller / Business</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Listings</th>
                        <th className="px-4 py-3.5">Paid Sales</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredSellers.map((seller) => (
                        <tr
                          key={seller._id}
                          className="transition-colors hover:bg-surface-tinted/35"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-ink">
                              {seller.businessName || seller.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {seller.name} · {seller.email}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={cn(
                                  "rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize",
                                  seller.sellerStatus === "approved"
                                    ? "border-success/25 bg-success-soft text-success"
                                    : seller.sellerStatus === "rejected"
                                      ? "border-destructive/20 bg-destructive/10 text-destructive"
                                      : "border-brand/25 bg-brand-soft text-brand",
                                )}
                              >
                                {seller.sellerStatus || "pending"}
                              </span>
                              {seller.isBanned && (
                                <span className="rounded-md border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                                  Suspended
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4 font-semibold text-ink">
                            {seller.listingsCount}
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-heading font-bold text-ink">
                              {formatBDT(seller.totalRevenue)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {seller.salesCount} paid order
                              {seller.salesCount === 1 ? "" : "s"}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              {seller.sellerStatus !== "approved" && (
                                <Button
                                  type="button"
                                  variant="brand"
                                  size="sm"
                                  disabled={busyId === seller._id}
                                  onClick={() =>
                                    handleSellerStatus(seller, "approved")
                                  }
                                  className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                                >
                                  <CheckCircle2 className="size-3.5" />
                                  Approve
                                </Button>
                              )}
                              {seller.sellerStatus === "pending" && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={busyId === seller._id}
                                  onClick={() =>
                                    handleSellerStatus(seller, "rejected")
                                  }
                                  className="h-8 rounded-lg border-destructive/25 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                                >
                                  <XCircle className="size-3.5" />
                                  Reject
                                </Button>
                              )}
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={busyId === seller._id}
                                onClick={() => handleToggleBan(seller)}
                                className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                              >
                                <Ban className="size-3.5" />
                                {seller.isBanned ? "Restore" : "Suspend"}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
