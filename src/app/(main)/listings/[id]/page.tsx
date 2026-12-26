import type { Metadata } from "next";

import { ListingDetailView } from "@/components/listings/listing-detail-view";

export const metadata: Metadata = {
  title: "Listing Details",
  description:
    "View pre-owned item photos, condition details, seller trust rating, and checkout options on Bechedaw.com.",
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="container-page">
        <ListingDetailView id={id} />
      </div>
    </section>
  );
}
