"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  PackageSearch,
  ShieldCheck,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  createCheckoutSession,
  fetchListingById,
  fetchMyProfile,
} from "@/lib/api";
import { CONDITION_META, formatBDT, getCategoryName } from "@/lib/format";
import type { ListingDetail, PopulatedSellerRef } from "@/types/listing";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80";

interface ShippingErrors {
  fullName?: string;
  phone?: string;
  street?: string;
  city?: string;
}

interface ShippingFormProps {
  listingId: string;
  defaultFullName: string;
  defaultPhone: string;
  defaultStreet: string;
  disabled: boolean;
}

function ShippingForm({
  listingId,
  defaultFullName,
  defaultPhone,
  defaultStreet,
  disabled,
}: ShippingFormProps) {
  const [fullName, setFullName] = useState(defaultFullName);
  const [phone, setPhone] = useState(defaultPhone);
  const [street, setStreet] = useState(defaultStreet);
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function clearError(field: keyof ShippingErrors) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: ShippingErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter the recipient's full name.";
    }
    if (phone.trim().length < 6) {
      nextErrors.phone = "Please enter a valid phone number.";
    }
    if (street.trim().length < 4) {
      nextErrors.street = "Please enter your delivery street address.";
    }
    if (city.trim().length < 2) {
      nextErrors.city = "Please enter your city or district.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const session = await createCheckoutSession({
        listingId,
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          street: street.trim(),
          city: city.trim(),
          area: area.trim(),
          notes: notes.trim(),
        },
      });

      toast.add({
        title: "Redirecting to Stripe",
        description: "Opening secure payment checkout…",
        type: "info",
      });

      window.location.href = session.checkoutUrl;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not start payment checkout.";
      setFormError(message);
      toast.add({
        title: "Checkout failed",
        description: message,
        type: "error",
      });
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-surface sm:p-8"
    >
      <div>
        <h2 className="font-heading text-xl font-bold text-ink">
          Shipping Details
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Confirm where the seller should ship your order after payment is
          verified.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{formError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ship-name" className="text-sm font-medium text-ink">
            Full Name
          </Label>
          <Input
            id="ship-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Arifuzzaman Khan"
            value={fullName}
            disabled={disabled || submitting}
            aria-invalid={Boolean(errors.fullName)}
            onChange={(event) => {
              setFullName(event.target.value);
              clearError("fullName");
            }}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
          {errors.fullName && (
            <p role="alert" className="text-xs text-destructive">
              {errors.fullName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ship-phone" className="text-sm font-medium text-ink">
            Phone Number
          </Label>
          <Input
            id="ship-phone"
            type="tel"
            autoComplete="tel"
            placeholder="e.g. 01711-000000"
            value={phone}
            disabled={disabled || submitting}
            aria-invalid={Boolean(errors.phone)}
            onChange={(event) => {
              setPhone(event.target.value);
              clearError("phone");
            }}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
          {errors.phone && (
            <p role="alert" className="text-xs text-destructive">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ship-street" className="text-sm font-medium text-ink">
          Street Address
        </Label>
        <Input
          id="ship-street"
          type="text"
          autoComplete="street-address"
          placeholder="House, Road, Flat number"
          value={street}
          disabled={disabled || submitting}
          aria-invalid={Boolean(errors.street)}
          onChange={(event) => {
            setStreet(event.target.value);
            clearError("street");
          }}
          className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
        />
        {errors.street && (
          <p role="alert" className="text-xs text-destructive">
            {errors.street}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ship-city" className="text-sm font-medium text-ink">
            City / District
          </Label>
          <Input
            id="ship-city"
            type="text"
            placeholder="e.g. Dhaka"
            value={city}
            disabled={disabled || submitting}
            aria-invalid={Boolean(errors.city)}
            onChange={(event) => {
              setCity(event.target.value);
              clearError("city");
            }}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
          {errors.city && (
            <p role="alert" className="text-xs text-destructive">
              {errors.city}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ship-area" className="text-sm font-medium text-ink">
            Area / Thana{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </Label>
          <Input
            id="ship-area"
            type="text"
            placeholder="e.g. Dhanmondi"
            value={area}
            disabled={disabled || submitting}
            onChange={(event) => setArea(event.target.value)}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ship-notes" className="text-sm font-medium text-ink">
          Delivery Notes{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="ship-notes"
          rows={3}
          placeholder="Any landmark or preferred delivery time…"
          value={notes}
          disabled={disabled || submitting}
          onChange={(event) => setNotes(event.target.value)}
          className="min-h-20 rounded-xl bg-surface-tinted/45 px-3.5 py-2.5 focus-visible:bg-card"
        />
      </div>

      <Button
        type="submit"
        variant="brand"
        size="xl"
        disabled={disabled || submitting}
        className="w-full rounded-xl font-semibold"
      >
        {submitting ? (
          <>
            <Loader2 className="animate-spin" />
            Redirecting to Stripe…
          </>
        ) : (
          <>
            <CreditCard className="size-4.5" />
            Proceed to Secure Payment
          </>
        )}
      </Button>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <Lock className="size-3.5 text-brand" />
        Final price is always verified server-side from our database.
      </p>
    </form>
  );
}

export function CheckoutView({ listingId }: { listingId: string }) {
  const { user, isPending } = useCurrentUser();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [profileDefaults, setProfileDefaults] = useState<{
    key: string;
    fullName: string;
    phone: string;
    street: string;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchListingById(listingId, controller.signal)
      .then((data) => {
        setListing(data);
        setErrorId(null);
        setResolvedId(listingId);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorId(listingId);
      });

    return () => controller.abort();
  }, [listingId]);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();

    fetchMyProfile(controller.signal)
      .then((profile) => {
        setProfileDefaults({
          key: user._id,
          fullName: profile?.name || user.name,
          phone: profile?.phone || "",
          street: profile?.address || "",
        });
      })
      .catch(() => {
        setProfileDefaults({
          key: user._id,
          fullName: user.name,
          phone: "",
          street: "",
        });
      });

    return () => controller.abort();
  }, [user]);

  const status: "loading" | "ready" | "not_found" | "error" =
    isPending || (errorId !== listingId && resolvedId !== listingId)
      ? "loading"
      : errorId === listingId
        ? "error"
        : listing
          ? "ready"
          : "not_found";

  if (status === "loading") {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Skeleton className="h-[520px] w-full rounded-3xl" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-elevated sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Lock className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-bold text-ink">
          Sign in to complete checkout
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          You need to be logged in so we can link your order, payment receipt,
          and delivery updates to your account.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/checkout/${listingId}`)}`}
            className={cn(
              buttonVariants({ variant: "brand", size: "xl" }),
              "rounded-xl px-6 font-semibold",
            )}
          >
            Sign In
          </Link>
          <Link
            href={`/listings/${listingId}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "xl" }),
              "rounded-xl px-6 font-semibold",
            )}
          >
            Back to Listing
          </Link>
        </div>
      </div>
    );
  }

  if (status === "error" || status === "not_found" || !listing) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-border bg-card/80 p-8 text-center sm:p-10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-ink-soft text-ink">
          <PackageSearch className="size-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          {status === "error"
            ? "Could not load listing"
            : "Listing unavailable"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing could not be found or is no longer available for
          checkout.
        </p>
        <Link
          href="/listings"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-10 rounded-xl px-5 font-semibold",
          )}
        >
          <ArrowLeft className="size-4" />
          Browse Listings
        </Link>
      </div>
    );
  }

  const sellerObj =
    typeof listing.sellerId === "object"
      ? (listing.sellerId as PopulatedSellerRef)
      : null;
  const sellerId = sellerObj?._id ?? String(listing.sellerId);
  const sellerName =
    sellerObj?.businessName || sellerObj?.name || listing.sellerName || "Seller";
  const isOwner = user._id === sellerId;
  const isSold = listing.status === "sold";
  const blocked = isOwner || isSold;
  const condition = CONDITION_META[listing.condition] ?? CONDITION_META.used;
  const imageSrc = listing.images[0] || FALLBACK_IMAGE;

  const formKey =
    profileDefaults?.key === user._id ? `loaded-${user._id}` : `init-${user._id}`;

  return (
    <div className="space-y-6">
      <Link
        href={`/listings/${listing._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        Back to listing
      </Link>

      {(isSold || isOwner) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>
            {isSold
              ? "This listing has already been sold and cannot be purchased."
              : "You cannot purchase your own listing."}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Shipping Form */}
        <div className="lg:col-span-7">
          <ShippingForm
            key={formKey}
            listingId={listing._id}
            defaultFullName={
              profileDefaults?.key === user._id
                ? profileDefaults.fullName
                : user.name
            }
            defaultPhone={
              profileDefaults?.key === user._id ? profileDefaults.phone : ""
            }
            defaultStreet={
              profileDefaults?.key === user._id ? profileDefaults.street : ""
            }
            disabled={blocked}
          />
        </div>

        {/* Order Summary */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-elevated ring-1 ring-ink/[0.04]">
            <h2 className="font-heading text-lg font-bold text-ink">
              Order Summary
            </h2>

            <div className="mt-4 flex gap-4 border-b border-border pb-5">
              <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image
                  src={imageSrc}
                  alt={listing.title}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-heading text-sm font-bold leading-snug text-ink">
                  {listing.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[10px] font-semibold",
                      condition.className,
                    )}
                  >
                    {condition.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {getCategoryName(listing)}
                  </span>
                </div>
                <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3 shrink-0 text-brand" />
                  <span className="truncate">{listing.location}</span>
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Seller</dt>
                <dd className="truncate font-medium text-ink">{sellerName}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Item price</dt>
                <dd className="font-medium text-ink">
                  {formatBDT(listing.price)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Platform fee</dt>
                <dd className="font-medium text-success">৳0</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <dt className="font-heading text-base font-bold text-ink">
                  Total due
                </dt>
                <dd className="font-heading text-2xl font-bold text-ink">
                  {formatBDT(listing.price)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-success/25 bg-success-soft/60 p-3 text-xs leading-relaxed text-ink">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
              <p>
                Powered by <span className="font-semibold">Stripe</span>. Your
                order is confirmed automatically once the server verifies the
                payment.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
