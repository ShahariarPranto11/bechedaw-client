import type { Metadata } from "next";

import { SellerProfileView } from "@/components/dashboard/seller/seller-profile-view";

export const metadata: Metadata = {
  title: "Seller Profile · Seller Dashboard",
};

export default function SellerProfilePage() {
  return <SellerProfileView />;
}
