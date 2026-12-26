import type { Metadata } from "next";

import { SellerListingsView } from "@/components/dashboard/seller/seller-listings-view";

export const metadata: Metadata = {
  title: "My Listings · Seller Dashboard",
};

export default function SellerListingsPage() {
  return <SellerListingsView />;
}
