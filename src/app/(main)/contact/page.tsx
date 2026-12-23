import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  Store,
} from "lucide-react";

import { ContactFaq } from "@/components/contact/contact-faq";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the Bechedaw.com support team for seller verification, order assistance, listing moderation, or partnership inquiries.",
};

const contactCards = [
  {
    icon: MapPin,
    title: "Dhaka Office",
    value: "House 24, Road 11, Banani, Dhaka 1213",
    note: "Marketplace operations & moderation hub",
    badgeClass: "bg-brand-soft text-brand",
  },
  {
    icon: Mail,
    title: "Email Support",
    value: "support@bechedaw.com",
    href: "mailto:support@bechedaw.com",
    note: "Replies within 24 hours",
    badgeClass: "bg-amber-100 text-amber-700",
  },
  {
    icon: Phone,
    title: "Phone Support",
    value: "+880 1700-000000",
    href: "tel:+8801700000000",
    note: "Sat–Thu, 10:00 AM – 7:00 PM BST",
    badgeClass: "bg-success-soft text-success",
  },
] as const;

export default function ContactPage() {
  return (
    <>
      {/* --------------------------- Page Header ---------------------------- */}
      <section className="relative isolate overflow-hidden pb-10 pt-12 sm:pb-12 sm:pt-16 lg:pt-20">
        <div
          aria-hidden="true"
          className="bg-architectural-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 -z-10 size-[420px] rounded-full bg-brand-glow/28 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 -z-10 size-[340px] rounded-full bg-cool-glow/24 blur-3xl"
        />

        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-ink shadow-surface">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-success"
              />
              Contact &amp; Support
            </span>
            <h1 className="mt-6 font-heading text-3xl font-bold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl">
              We&apos;re here to help you{" "}
              <span className="text-brand">buy &amp; sell safely</span>.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Questions about seller verification, a recent order, or a listing?
              Send our team a note and we&apos;ll get back promptly.
            </p>
          </div>
        </div>
      </section>

      {/* --------------------------- Main 12-Col Grid ----------------------- */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left column: Contact info + quick routing */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {contactCards.map(({ icon: Icon, title, value, note, badgeClass, ...rest }) => (
              <div
                key={title}
                className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-surface ring-1 ring-ink/[0.04]"
              >
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${badgeClass}`}
                >
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {title}
                  </p>
                  {"href" in rest && rest.href ? (
                    <a
                      href={rest.href}
                      className="mt-1 block truncate font-heading text-base font-bold text-ink transition-colors hover:text-brand"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="mt-1 font-heading text-base font-bold text-ink">
                      {value}
                    </p>
                  )}
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5 shrink-0" />
                    {note}
                  </p>
                </div>
              </div>
            ))}

            {/* Quick Help Routing Card */}
            <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-ink bg-ink p-6 text-primary-foreground shadow-elevated ring-1 ring-inset ring-white/12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-brand/25 blur-3xl"
              />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                  Quick Routing
                </p>
                <h2 className="mt-2 font-heading text-lg font-bold text-white">
                  Need faster help?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/72">
                  Jump directly to the right page for common marketplace
                  requests.
                </p>
              </div>

              <div className="relative mt-5 space-y-2.5">
                <Link
                  href="/become-seller"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-2.5 text-sm font-medium text-white/90 transition-colors hover:border-white/25 hover:bg-white/[0.12]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Store className="size-4 text-brand" />
                    Seller application &amp; approval
                  </span>
                  <ArrowRight className="size-4 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>

                <Link
                  href="/about#terms"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-2.5 text-sm font-medium text-white/90 transition-colors hover:border-white/25 hover:bg-white/[0.12]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FileText className="size-4 text-amber-300" />
                    Marketplace terms &amp; review policy
                  </span>
                  <ArrowRight className="size-4 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>

                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-200">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                  <span>
                    For urgent payment or order safety disputes, select{" "}
                    <strong className="font-semibold text-white">
                      Order &amp; Payment
                    </strong>{" "}
                    in the form and include your order ID.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Interactive Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>

      {/* ------------------------------ FAQ --------------------------------- */}
      <ContactFaq />
    </>
  );
}
