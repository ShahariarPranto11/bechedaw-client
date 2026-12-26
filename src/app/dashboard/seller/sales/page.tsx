import type { Metadata } from "next";

import { SellerSalesView } from "@/components/dashboard/seller/seller-sales-view";

export const metadata: Metadata = {
  title: "My Sales · Seller Dashboard",
};

export default function SellerSalesPage() {
  return <SellerSalesView />;
}
