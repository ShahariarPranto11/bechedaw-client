"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

const marketplaceLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "Become a Seller", href: "/become-seller" },
] as const;

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms of Service", href: "/about#terms" },
  { label: "Privacy Policy", href: "/about#privacy" },
] as const;

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

const socialLinks = [
  {
    label: "Follow Bechedaw on X",
    href: "https://x.com",
    icon: XIcon,
    hoverClass: "hover:border-white/40 hover:bg-white hover:text-ink",
  },
  {
    label: "Follow Bechedaw on Facebook",
    href: "https://facebook.com",
    icon: FacebookIcon,
    hoverClass:
      "hover:border-blue-400/50 hover:bg-blue-500/25 hover:text-blue-200",
  },
  {
    label: "Follow Bechedaw on Instagram",
    href: "https://instagram.com",
    icon: InstagramIcon,
    hoverClass:
      "hover:border-pink-400/50 hover:bg-pink-500/25 hover:text-pink-200",
  },
  {
    label: "Follow Bechedaw on LinkedIn",
    href: "https://linkedin.com",
    icon: LinkedInIcon,
    hoverClass:
      "hover:border-sky-400/50 hover:bg-sky-500/25 hover:text-sky-200",
  },
] as const;

export function Footer() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="relative isolate overflow-hidden bg-ink text-primary-foreground">
      {/* Top colorful accent ribbon */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-linear-to-r from-brand via-amber-400 to-emerald-400"
      />

      {/* Layered ambient color orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 -z-10 size-96 rounded-full bg-brand/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 -z-10 size-80 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 -z-10 size-96 rounded-full bg-emerald-500/18 blur-3xl"
      />

      {/* Subtle architectural white grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.045] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:48px_48px]"
      />

      <div className="container-page">
        <div className="grid gap-10 py-14 sm:py-16 lg:grid-cols-12 lg:gap-8">
          {/* Brand + Frosted Newsletter Card */}
          <div className="lg:col-span-4">
            <Logo inverted />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/72">
              A trusted community marketplace for buying and selling pre-owned
              goods with verified sellers, moderated listings, and secure online
              payments.
            </p>

            <div className="mt-6 max-w-sm rounded-2xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-amber-200">
                <Sparkles className="size-3.5 text-amber-300" />
                Weekly Picks Newsletter
              </p>

              {subscribed ? (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                  <div>
                    <p className="font-semibold">
                      Thanks! You&apos;re subscribed to weekly marketplace picks.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubscribed(false)}
                      className="mt-1 underline underline-offset-2 opacity-85 hover:opacity-100"
                    >
                      Use a different email
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  noValidate
                  className="mt-3 space-y-2"
                >
                  <div className="flex gap-2">
                    <label htmlFor="footer-newsletter" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="footer-newsletter"
                      type="email"
                      suppressHydrationWarning
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(error)}
                      className={cn(
                        "h-10 min-w-0 flex-1 rounded-xl border bg-white/10 px-3.5 text-sm text-white outline-none transition-colors placeholder:text-white/45 focus:bg-white/15 focus:ring-3 focus:ring-brand/25",
                        error
                          ? "border-rose-400 focus:border-rose-400"
                          : "border-white/15 focus:border-brand"
                      )}
                    />
                    <Button
                      type="submit"
                      variant="brand"
                      size="lg"
                      className="h-10 shrink-0 rounded-xl px-4 text-[13px] font-semibold"
                    >
                      Subscribe
                    </Button>
                  </div>
                  {error && (
                    <p role="alert" className="text-xs text-rose-300">
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Marketplace links */}
          <div className="lg:col-span-2 lg:pl-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-300/90">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5">
              {marketplaceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block text-sm text-white/75 transition-all hover:translate-x-0.5 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-300/90">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block text-sm text-white/75 transition-all hover:translate-x-0.5 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-300/90">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/78">
              <li className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/20 text-orange-300 ring-1 ring-brand/30">
                  <MapPin className="size-4" />
                </span>
                <span className="pt-1">
                  House 24, Road 11, Banani, Dhaka 1213
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/25">
                  <Mail className="size-4" />
                </span>
                <a
                  href="mailto:support@bechedaw.com"
                  className="transition-colors hover:text-white"
                >
                  support@bechedaw.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25">
                  <Phone className="size-4" />
                </span>
                <a
                  href="tel:+8801700000000"
                  className="transition-colors hover:text-white"
                >
                  +880 1700-000000
                </a>
              </li>
            </ul>

            <div className="mt-6">
              <p className="text-xs font-semibold text-white/90">Follow us</p>
              <div className="mt-2.5 flex items-center gap-2.5">
                {socialLinks.map(({ label, href, icon: Icon, hoverClass }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={cn(
                      "inline-flex size-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.07] text-white/80 transition-all duration-200 hover:-translate-y-0.5",
                      hoverClass
                    )}
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-white/60 sm:flex-row">
          <p>&copy; 2026 Bechedaw.com. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/12 px-3 py-1 font-medium text-emerald-200">
            <ShieldCheck className="size-3.5 text-emerald-300" />
            Secure checkout powered by Stripe &amp; SSLCommerz
          </p>
        </div>
      </div>
    </footer>
  );
}
