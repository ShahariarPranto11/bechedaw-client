import type { Metadata } from "next";

import { SellerOverview } from "@/components/dashboard/seller/seller-overview";

export const metadata: Metadata = {
  title: "Seller Dashboard",
};

export default function SellerDashboardPage() {
  return <SellerOverview />;
}
