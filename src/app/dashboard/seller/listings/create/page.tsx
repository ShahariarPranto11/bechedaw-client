import type { Metadata } from "next";

import { SellerListingForm } from "@/components/dashboard/seller/seller-listing-form";

export const metadata: Metadata = {
  title: "Create Listing · Seller Dashboard",
};

export default function CreateSellerListingPage() {
  return <SellerListingForm mode="create" />;
}
