"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Loader2,
  RotateCw,
  Search,
  Store,
  Users,
} from "lucide-react";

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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import {
  fetchAdminUsers,
  promoteUserToSeller,
  toggleAdminUserBan,
} from "@/lib/api";
import type { AdminUserRecord } from "@/types/admin";

const ROLE_TABS = [
  { value: "all", label: "All" },
  { value: "user", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
] as const;

type PendingUserAction =
  | { type: "ban"; user: AdminUserRecord; nextBanned: boolean }
  | { type: "promote"; user: AdminUserRecord };

export function AdminUsersView() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [retryToken, setRetryToken] = useState(0);
  const [pendingAction, setPendingAction] = useState<PendingUserAction | null>(
    null,
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchAdminUsers({}, controller.signal)
      .then((data) => {
        setUsers(data);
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

  async function handleConfirmAction() {
    if (!pendingAction) return;
    const target = pendingAction.user;
    setBusyId(target._id);

    try {
      if (pendingAction.type === "ban") {
        const updated = await toggleAdminUserBan(
          target._id,
          pendingAction.nextBanned,
        );
        setUsers((prev) =>
          prev.map((u) =>
            u._id === target._id ? { ...u, isBanned: updated.isBanned } : u,
          ),
        );
        toast.add({
          title: updated.isBanned ? "User banned" : "User unbanned",
          description: `${target.name} has been ${updated.isBanned ? "restricted" : "restored"}.`,
          type: "success",
        });
      } else {
        const updated = await promoteUserToSeller(target._id);
        setUsers((prev) =>
          prev.map((u) =>
            u._id === target._id
              ? {
                  ...u,
                  role: updated.role,
                  sellerStatus: updated.sellerStatus,
                }
              : u,
          ),
        );
        toast.add({
          title: "Promoted to seller",
          description: `${target.name} is now an approved seller.`,
          type: "success",
        });
      }
    } catch (error) {
      toast.add({
        title: "Action failed",
        description:
          error instanceof Error ? error.message : "Could not update user.",
        type: "error",
      });
    } finally {
      setBusyId(null);
      setPendingAction(null);
    }
  }

  const normalizedQuery = search.trim().toLowerCase();
  const filtered = users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (!normalizedQuery) return true;
    return (
      u.name.toLowerCase().includes(normalizedQuery) ||
      u.email.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          User Management
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search accounts by name or email, inspect activity, ban/unban, or
          promote buyers to approved sellers.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {ROLE_TABS.map((tab) => {
            const active = roleFilter === tab.value;
            const count =
              tab.value === "all"
                ? users.length
                : users.filter((u) => u.role === tab.value).length;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setRoleFilter(tab.value)}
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
            placeholder="Search name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl bg-card pl-9 text-sm"
          />
        </div>
      </div>

      {status === "loading" && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
          <AlertCircle className="size-8 text-destructive" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            Could not load users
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
          <Users className="size-8 text-muted-foreground" />
          <h2 className="mt-3 font-heading text-lg font-bold text-ink">
            No matching users
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search or role filter.
          </p>
        </div>
      )}

      {status === "ready" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Activity</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((user) => {
                  const avatarSrc = user.profileImage || user.image || "";
                  return (
                    <tr
                      key={user._id}
                      className="transition-colors hover:bg-surface-tinted/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 shrink-0">
                            {avatarSrc && (
                              <AvatarImage src={avatarSrc} alt={user.name} />
                            )}
                            <AvatarFallback className="bg-ink-soft text-xs font-bold text-ink">
                              {user.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center rounded-md border border-border bg-muted/60 px-2 py-0.5 text-xs font-semibold capitalize text-ink">
                          {user.role}
                          {user.role === "seller" && user.sellerStatus
                            ? ` · ${user.sellerStatus}`
                            : ""}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">
                        {user.ordersCount} order
                        {user.ordersCount === 1 ? "" : "s"} ·{" "}
                        {user.listingsCount} listing
                        {user.listingsCount === 1 ? "" : "s"}
                      </td>
                      <td className="px-4 py-4">
                        {user.isBanned ? (
                          <span className="inline-flex items-center rounded-md border border-destructive/25 bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
                            Banned
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md border border-success/25 bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {user.role === "user" && !user.isBanned && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={busyId === user._id}
                              onClick={() =>
                                setPendingAction({ type: "promote", user })
                              }
                              className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                            >
                              <Store className="size-3.5" />
                              Promote Seller
                            </Button>
                          )}
                          {user.role !== "admin" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={busyId === user._id}
                              onClick={() =>
                                setPendingAction({
                                  type: "ban",
                                  user,
                                  nextBanned: !user.isBanned,
                                })
                              }
                              className={cn(
                                "h-8 rounded-lg px-2.5 text-xs font-semibold",
                                user.isBanned
                                  ? "border-success/35 text-success hover:bg-success-soft/60"
                                  : "border-destructive/25 text-destructive hover:bg-destructive/10",
                              )}
                            >
                              {busyId === user._id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : user.isBanned ? (
                                <CheckCircle2 className="size-3.5" />
                              ) : (
                                <Ban className="size-3.5" />
                              )}
                              {user.isBanned ? "Unban" : "Ban"}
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
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingAction?.type === "promote"
                ? `Promote ${pendingAction.user.name} to Seller?`
                : pendingAction?.nextBanned
                  ? `Ban ${pendingAction.user.name}?`
                  : `Unban ${pendingAction?.user.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction?.type === "promote"
                ? "This user will immediately gain approved seller access and can publish listings."
                : pendingAction?.nextBanned
                  ? "Banned users cannot sign in or perform protected actions until unbanned."
                  : "This user will regain full access to their account."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busyId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(busyId)}
              onClick={handleConfirmAction}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
