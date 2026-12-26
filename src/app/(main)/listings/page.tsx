import type { Metadata } from "next";
import { Suspense } from "react";

import {
  ListingsExplorer,
  ListingsExplorerSkeleton,
} from "@/components/listings/listings-explorer";

export const metadata: Metadata = {
  title: "Browse Listings",
  description:
    "Search, filter, sort, and explore approved pre-owned goods across Bangladesh on Bechedaw.com.",
};

export default function ListingsPage() {
  return (
    <section className="py-10 sm:py-12 lg:py-14">
      <div className="container-page">
        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Marketplace
          </p>
          <h1 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Browse Listings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Filter verified pre-owned electronics, furniture, vehicles, books,
            fashion, and home appliances directly from our live database.
          </p>
        </div>

        <Suspense fallback={<ListingsExplorerSkeleton />}>
          <ListingsExplorer />
        </Suspense>
      </div>
    </section>
  );
}
