import type { ReactNode } from "react";

import { DashboardGuard } from "@/components/dashboard/dashboard-guard";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview", exact: true },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: "users" },
  { label: "Manage Sellers", href: "/dashboard/admin/sellers", icon: "seller" },
  {
    label: "Manage Listings",
    href: "/dashboard/admin/listings",
    icon: "moderation",
  },
  {
    label: "Categories",
    href: "/dashboard/admin/categories",
    icon: "categories",
  },
  { label: "Orders", href: "/dashboard/admin/orders", icon: "orders" },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: "transactions",
  },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: "reviews" },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardGuard allowedRoles={["admin"]}>
      <DashboardShell portalLabel="Admin Console" navItems={ADMIN_NAV_ITEMS}>
        {children}
      </DashboardShell>
    </DashboardGuard>
  );
}
