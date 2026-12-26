import type { Metadata } from "next";

import { SellerEditListingView } from "@/components/dashboard/seller/seller-edit-listing-view";

export const metadata: Metadata = {
  title: "Edit Listing · Seller Dashboard",
};

export default async function EditSellerListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SellerEditListingView listingId={id} />;
}
