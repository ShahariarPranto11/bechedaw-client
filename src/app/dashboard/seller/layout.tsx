import type { ReactNode } from "react";

import { DashboardGuard } from "@/components/dashboard/dashboard-guard";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";

const SELLER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: "overview", exact: true },
  {
    label: "My Listings",
    href: "/dashboard/seller/listings",
    icon: "listings",
    exact: true,
  },
  {
    label: "Create Listing",
    href: "/dashboard/seller/listings/create",
    icon: "create",
  },
  { label: "My Sales", href: "/dashboard/seller/sales", icon: "sales" },
  {
    label: "My Purchases",
    href: "/dashboard/seller/purchases",
    icon: "purchases",
  },
  {
    label: "Seller Profile",
    href: "/dashboard/seller/profile",
    icon: "profile",
  },
];

export default function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardGuard allowedRoles={["seller"]} requireApprovedSeller>
      <DashboardShell portalLabel="Seller Studio" navItems={SELLER_NAV_ITEMS}>
        {children}
      </DashboardShell>
    </DashboardGuard>
  );
}
