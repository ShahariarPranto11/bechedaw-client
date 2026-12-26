"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import { Clock, ShieldAlert } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { UserRole } from "@/types/user";

interface DashboardGuardProps {
  allowedRoles?: UserRole[];
  requireApprovedSeller?: boolean;
  children: ReactNode;
}

function DashboardGuardSkeleton() {
  return (
    <div className="flex min-h-dvh w-full bg-background">
      <div className="hidden w-64 shrink-0 border-r border-border bg-card p-5 lg:block">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <div className="mt-8 space-y-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-full rounded-xl" />
          ))}
        </div>
      </div>
      <div className="flex-1 space-y-6 p-6 sm:p-8">
        <Skeleton className="h-8 w-52 rounded-lg" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    </div>
  );
}

export function DashboardGuard({
  allowedRoles,
  requireApprovedSeller = false,
  children,
}: DashboardGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isPending } = useCurrentUser();

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [allowedRoles, isPending, pathname, router, user]);

  // Refresh-safe: never redirect while Better Auth session is still hydrating
  if (isPending || !user) {
    return <DashboardGuardSkeleton />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <DashboardGuardSkeleton />;
  }

  if (
    requireApprovedSeller &&
    user.role === "seller" &&
    user.sellerStatus !== "approved"
  ) {
    const isRejected = user.sellerStatus === "rejected";
    return (
      <div className="flex min-h-dvh items-center justify-center bg-page-canvas p-6">
        <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-elevated sm:p-10">
          <span
            className={cn(
              "mx-auto flex size-14 items-center justify-center rounded-2xl",
              isRejected
                ? "bg-destructive/10 text-destructive"
                : "bg-brand-soft text-brand",
            )}
          >
            {isRejected ? (
              <ShieldAlert className="size-7" />
            ) : (
              <Clock className="size-7" />
            )}
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold text-ink">
            {isRejected
              ? "Seller application rejected"
              : "Seller account pending approval"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {isRejected
              ? "Your seller request was not approved. Please review your details or contact support to re-apply."
              : "Your seller account is awaiting admin verification. You can continue buying, saving items, and tracking orders from the Buyer Dashboard."}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard/user"
              className={cn(
                buttonVariants({ variant: "brand", size: "lg" }),
                "h-11 rounded-xl px-6 font-semibold",
              )}
            >
              Open Buyer Dashboard
            </Link>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-xl px-6 font-semibold",
              )}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
