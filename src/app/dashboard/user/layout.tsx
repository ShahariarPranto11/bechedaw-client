import type { ReactNode } from "react";

import { DashboardGuard } from "@/components/dashboard/dashboard-guard";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const USER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/user", icon: "overview", exact: true },
  { label: "My Orders", href: "/dashboard/user/orders", icon: "orders" },
  { label: "My Reviews", href: "/dashboard/user/reviews", icon: "reviews" },
  { label: "Wishlist", href: "/dashboard/user/wishlist", icon: "wishlist" },
  {
    label: "Become a Seller",
    href: "/dashboard/user/become-seller",
    icon: "seller",
  },
  { label: "Profile Settings", href: "/dashboard/user/profile", icon: "profile" },
];

export default function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardGuard allowedRoles={["user", "seller", "admin"]}>
      <DashboardShell portalLabel="Buyer Dashboard" navItems={USER_NAV_ITEMS}>
        {children}
      </DashboardShell>
    </DashboardGuard>
  );
}
