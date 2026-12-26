"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { BecomeSellerView } from "@/components/seller/become-seller-view";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function DashboardBecomeSellerPage() {
  const router = useRouter();
  const { user, isPending } = useCurrentUser();

  useEffect(() => {
    if (!isPending && user?.role === "seller" && user.sellerStatus === "approved") {
      router.replace("/dashboard/seller");
    }
  }, [isPending, router, user]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Upgrade Account
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Become a Seller
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Submit your business details to start listing pre-owned items on
          Bechedaw.com.
        </p>
      </div>

      <BecomeSellerView />
    </div>
  );
}
