import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { CheckoutCancelView } from "@/components/checkout/checkout-cancel-view";

export const metadata: Metadata = {
  title: "Checkout Cancelled",
  description: "Your payment was cancelled. No charge was made.",
};

export default function CheckoutCancelPage() {
  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="container-page">
        <Suspense
          fallback={
            <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-surface">
              <Loader2 className="mx-auto size-8 animate-spin text-brand" />
            </div>
          }
        >
          <CheckoutCancelView />
        </Suspense>
      </div>
    </section>
  );
}
