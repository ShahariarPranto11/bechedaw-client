import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { CheckoutSuccessView } from "@/components/checkout/checkout-success-view";

export const metadata: Metadata = {
  title: "Payment Verified",
  description: "Your Bechedaw.com payment verification receipt.",
};

export default function CheckoutSuccessPage() {
  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="container-page">
        <Suspense
          fallback={
            <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-surface">
              <Loader2 className="mx-auto size-10 animate-spin text-brand" />
              <p className="mt-4 text-sm text-muted-foreground">
                Loading payment receipt…
              </p>
            </div>
          }
        >
          <CheckoutSuccessView />
        </Suspense>
      </div>
    </section>
  );
}
