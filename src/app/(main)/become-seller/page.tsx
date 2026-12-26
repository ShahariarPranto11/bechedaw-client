import type { Metadata } from "next";

import { BecomeSellerView } from "@/components/seller/become-seller-view";

export const metadata: Metadata = {
  title: "Become a Seller",
  description:
    "Apply to become a verified seller on Bechedaw.com and reach buyers across Bangladesh.",
};

export default function BecomeSellerPage() {
  return (
    <section className="py-10 sm:py-12 lg:py-16">
      <div className="container-page">
        <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Sell on Bechedaw
          </p>
          <h1 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Turn pre-owned items into cash
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Join verified community sellers with moderated listings, protected
            checkout, and built-in sales tracking.
          </p>
        </div>

        <BecomeSellerView />
      </div>
    </section>
  );
}
