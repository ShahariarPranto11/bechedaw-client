"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useCurrentUser } from "@/hooks/use-current-user";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, isPending } = useCurrentUser();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login?callbackUrl=/dashboard");
      return;
    }
    if (user.role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }
    if (user.role === "seller" && user.sellerStatus === "approved") {
      router.replace("/dashboard/seller");
      return;
    }
    router.replace("/dashboard/user");
  }, [isPending, router, user]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-brand" />
        Opening your dashboard…
      </div>
    </div>
  );
}
