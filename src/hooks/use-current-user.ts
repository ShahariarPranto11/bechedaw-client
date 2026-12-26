"use client";

import { useCallback, useMemo } from "react";
import { authClient } from "@/lib/auth-client";
import type { SellerStatus, SessionUser, UserRole } from "@/types/user";

interface CurrentUserState {
  user: SessionUser | null;
  isPending: boolean;
  signOut: () => Promise<void>;
}

const VALID_ROLES = new Set<UserRole>(["admin", "user", "seller"]);
const VALID_SELLER_STATUSES = new Set<SellerStatus>([
  "pending",
  "approved",
  "rejected",
]);

function normalizeRole(value: unknown): UserRole {
  return typeof value === "string" && VALID_ROLES.has(value as UserRole)
    ? (value as UserRole)
    : "user";
}

function normalizeSellerStatus(value: unknown): SellerStatus | null {
  return typeof value === "string" &&
    VALID_SELLER_STATUSES.has(value as SellerStatus)
    ? (value as SellerStatus)
    : null;
}

/**
 * Auth session hook used across the storefront.
 * Backed by the Express Better Auth server via `authClient`.
 */
export function useCurrentUser(): CurrentUserState {
  const { data: session, isPending } = authClient.useSession();

  const user = useMemo<SessionUser | null>(() => {
    const raw = session?.user;
    if (!raw) return null;

    return {
      _id: raw.id,
      name: raw.name,
      email: raw.email,
      profileImage: raw.profileImage ?? raw.image ?? null,
      role: normalizeRole(raw.role),
      sellerStatus: normalizeSellerStatus(raw.sellerStatus),
    };
  }, [session?.user]);

  const signOut = useCallback(async () => {
    await authClient.signOut();
  }, []);

  return { user, isPending, signOut };
}
