"use client";

import { useCallback } from "react";
import type { SessionUser } from "@/types/user";

interface CurrentUserState {
  user: SessionUser | null;
  isPending: boolean;
  signOut: () => Promise<void>;
}

/**
 * Auth session hook used across the storefront.
 *
 * TODO(auth): Replace this placeholder with the BetterAuth client
 * (`authClient.useSession()`) once `src/lib/auth-client.ts` is wired to the
 * Express backend. The return shape should stay the same so UI consumers
 * (navbar, guards, dashboards) don't need to change.
 */
export function useCurrentUser(): CurrentUserState {
  const signOut = useCallback(async () => {}, []);
  return { user: null, isPending: false, signOut };
}
