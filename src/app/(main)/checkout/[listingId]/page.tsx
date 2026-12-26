import type { Metadata } from "next";

import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Confirm your shipping details and complete secure payment with Stripe on Bechedaw.com.",
};

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = await params;

  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="container-page">
        <div className="mb-6 sm:mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Secure Checkout
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Complete your order
          </h1>
        </div>

        <CheckoutView listingId={listingId} />
      </div>
    </section>
  );
}
