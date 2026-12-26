"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  Eye,
  Heart,
  Loader2,
  MapPin,
  PackageSearch,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";

import { ListingCard } from "@/components/shared/listing-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  fetchListingById,
  fetchListings,
  fetchMyWishlist,
  fetchReviews,
  toggleWishlistItem,
} from "@/lib/api";
import { CONDITION_META, formatBDT, getCategoryName } from "@/lib/format";
import type {
  Listing,
  ListingDetail,
  PopulatedCategoryRef,
  PopulatedSellerRef,
} from "@/types/listing";
import type { Testimonial } from "@/types/review";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(dateString: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(dateString));
  } catch {
    return "";
  }
}

export function ListingDetailSkeleton() {
  return (
    <div className="space-y-10">
      <Skeleton className="h-5 w-72 rounded-md" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="flex gap-3">
            <Skeleton className="size-20 rounded-xl" />
            <Skeleton className="size-20 rounded-xl" />
          </div>
        </div>
        <div className="space-y-5 lg:col-span-5">
          <Skeleton className="h-64 w-full rounded-3xl" />
          <Skeleton className="h-44 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

export function ListingDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { user } = useCurrentUser();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [related, setRelated] = useState<Listing[]>([]);
  const [sellerReviews, setSellerReviews] = useState<Testimonial[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);

  const status: "loading" | "ready" | "not_found" | "error" =
    errorId === id
      ? "error"
      : resolvedId !== id
        ? "loading"
        : listing
          ? "ready"
          : "not_found";

  useEffect(() => {
    const controller = new AbortController();

    fetchListingById(id, controller.signal)
      .then((data) => {
        setListing(data);
        setActiveImageIndex(0);
        setErrorId(null);
        setResolvedId(id);

        if (!data) {
          setRelated([]);
          setSellerReviews([]);
          return;
        }

        const catId =
          typeof data.categoryId === "object"
            ? data.categoryId._id
            : data.categoryId;
        const sellerId =
          typeof data.sellerId === "object" ? data.sellerId._id : data.sellerId;

        if (catId) {
          fetchListings({ category: catId, limit: 4 }, controller.signal)
            .then((res) => {
              setRelated(res.data.filter((item) => item._id !== data._id).slice(0, 3));
            })
            .catch(() => {});
        }

        if (sellerId) {
          fetchReviews({ sellerId, limit: 3 }, controller.signal)
            .then((res) => setSellerReviews(res))
            .catch(() => {});
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorId(id);
      });

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    fetchMyWishlist(controller.signal)
      .then((items) => {
        setSaved(items.some((item) => item._id === id));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [user, id]);

  async function handleToggleWishlist() {
    if (!user) {
      toast.add({
        title: "Sign in required",
        description: "Please log in to save listings to your wishlist.",
        type: "info",
      });
      router.push(`/login?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }

    setSavingWishlist(true);
    try {
      const result = await toggleWishlistItem(id);
      setSaved(result.saved);
      toast.add({
        title: result.saved ? "Saved to wishlist" : "Removed from wishlist",
        description: result.saved
          ? "You can revisit this item anytime from your dashboard."
          : "This listing has been removed from your saved items.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Could not update wishlist",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setSavingWishlist(false);
    }
  }

  function handleBuyNow() {
    if (!listing) return;
    if (!user) {
      toast.add({
        title: "Sign in to checkout",
        description: "Please log in before placing an order.",
        type: "info",
      });
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/checkout/${listing._id}`)}`,
      );
      return;
    }
    router.push(`/checkout/${listing._id}`);
  }

  if (status === "loading") {
    return <ListingDetailSkeleton />;
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-20 text-center shadow-surface">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          Could not load this listing
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          We had trouble reaching the server. Please refresh or head back to
          browse listings.
        </p>
        <Link
          href="/listings"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-10 rounded-xl px-5 font-semibold",
          )}
        >
          <ArrowLeft className="size-4" />
          Back to Listings
        </Link>
      </div>
    );
  }

  if (status === "not_found" || !listing) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/80 px-6 py-20 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-ink-soft text-ink">
          <PackageSearch className="size-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">
          Listing not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          This item may have been removed, sold, or is still pending admin
          approval.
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

  const images =
    listing.images.length > 0 ? listing.images : [FALLBACK_IMAGE];
  const currentImage = images[activeImageIndex] ?? images[0];
  const condition = CONDITION_META[listing.condition] ?? CONDITION_META.used;
  const categoryName = getCategoryName(listing);
  const categoryObj =
    typeof listing.categoryId === "object"
      ? (listing.categoryId as PopulatedCategoryRef)
      : null;
  const sellerObj =
    typeof listing.sellerId === "object"
      ? (listing.sellerId as PopulatedSellerRef)
      : null;
  const sellerId = sellerObj?._id ?? String(listing.sellerId);
  const sellerName = sellerObj?.name ?? listing.sellerName ?? "Verified Seller";
  const sellerAvatar = sellerObj?.profileImage ?? sellerObj?.image ?? null;
  const isOwner = Boolean(user && user._id === sellerId);
  const isSold = listing.status === "sold";
  const isWishlistSaved = Boolean(user && saved);

  return (
    <div className="space-y-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm"
      >
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/listings" className="transition-colors hover:text-ink">
          Browse Listings
        </Link>
        {categoryObj && (
          <>
            <ChevronRight className="size-3.5" />
            <Link
              href={`/categories/${categoryObj._id}`}
              className="transition-colors hover:text-ink"
            >
              {categoryObj.name}
            </Link>
          </>
        )}
        <ChevronRight className="size-3.5" />
        <span className="truncate text-ink">{listing.title}</span>
      </nav>

      {/* Main layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Gallery + Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-muted shadow-surface">
              <Image
                src={currentImage}
                alt={listing.title}
                fill
                priority
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4">
                <span
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm",
                    condition.className,
                  )}
                >
                  {condition.label}
                </span>
                <div className="flex items-center gap-2">
                  {listing.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1 text-xs font-semibold text-brand-foreground shadow-sm">
                      <Sparkles className="size-3.5" />
                      Featured
                    </span>
                  )}
                  {isSold && (
                    <span className="rounded-lg bg-ink px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                      Sold
                    </span>
                  )}
                </div>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((imgUrl, idx) => {
                  const active = idx === activeImageIndex;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={cn(
                        "relative size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-muted transition-all",
                        active
                          ? "border-brand ring-2 ring-brand/25"
                          : "border-transparent opacity-75 hover:opacity-100",
                      )}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${listing.title} thumbnail ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-surface sm:p-7">
            <h2 className="font-heading text-lg font-bold text-ink sm:text-xl">
              About this item
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground sm:text-[0.95rem]">
              {listing.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Condition
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {condition.label}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Category
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {categoryName}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Location
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {listing.location}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Purchase + Seller Trust sidebar */}
        <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-5">
          {/* Price & CTA card */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-elevated ring-1 ring-ink/[0.04] sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              {categoryObj ? (
                <Link
                  href={`/categories/${categoryObj._id}`}
                  className="rounded-md bg-ink-soft px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:bg-brand-soft hover:text-brand"
                >
                  {categoryName}
                </Link>
              ) : (
                <span className="rounded-md bg-ink-soft px-2.5 py-1 text-xs font-semibold text-ink">
                  {categoryName}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                <ShieldCheck className="size-3.5" />
                Moderated
              </span>
            </div>

            <h1 className="mt-3.5 font-heading text-2xl font-bold leading-tight tracking-tight text-ink sm:text-[1.75rem]">
              {listing.title}
            </h1>

            <p className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {formatBDT(listing.price)}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-brand" />
                {listing.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-4" />
                {listing.views} views
              </span>
              {listing.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" />
                  {formatDate(listing.createdAt)}
                </span>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="brand"
                size="xl"
                disabled={isSold || isOwner}
                onClick={handleBuyNow}
                className="flex-1 rounded-xl font-semibold"
              >
                <ShoppingBag className="size-4.5" />
                {isSold
                  ? "Already Sold"
                  : isOwner
                    ? "Your Listing"
                    : "Buy Now"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xl"
                disabled={savingWishlist}
                onClick={handleToggleWishlist}
                aria-pressed={isWishlistSaved}
                className={cn(
                  "rounded-xl px-5 font-semibold",
                  isWishlistSaved &&
                    "border-brand/45 bg-brand-soft/55 text-brand hover:bg-brand-soft",
                )}
              >
                {savingWishlist ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Heart
                    className={cn(isWishlistSaved && "fill-brand text-brand")}
                  />
                )}
                {isWishlistSaved ? "Saved" : "Save"}
              </Button>
            </div>

            {isOwner && (
              <p className="mt-3 text-xs text-muted-foreground">
                This is your own listing, so checkout is disabled.
              </p>
            )}

            <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              Payments are verified server-side against the database price.
              Delivery status and review eligibility are tracked inside your
              dashboard.
            </p>
          </div>

          {/* Seller trust card */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-surface">
            <div className="flex items-start gap-3.5">
              <Avatar className="size-12 shrink-0 ring-2 ring-border">
                {sellerAvatar && (
                  <AvatarImage src={sellerAvatar} alt={sellerName} />
                )}
                <AvatarFallback className="bg-ink-soft text-sm font-semibold text-ink">
                  {getInitials(sellerName)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate font-heading text-base font-bold text-ink">
                    {sellerObj?.businessName || sellerName}
                  </p>
                  {sellerObj?.sellerStatus === "approved" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                      <BadgeCheck className="size-3" />
                      Verified
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Listed by {sellerName}
                  {sellerObj?.address ? ` · ${sellerObj.address}` : ""}
                </p>

                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Star className="size-3.5 fill-brand text-brand" />
                  {listing.sellerRating &&
                  listing.sellerRating.reviewCount > 0 ? (
                    <span>
                      {listing.sellerRating.averageRating} / 5{" "}
                      <span className="font-normal text-muted-foreground">
                        ({listing.sellerRating.reviewCount} review
                        {listing.sellerRating.reviewCount === 1 ? "" : "s"})
                      </span>
                    </span>
                  ) : (
                    <span className="font-normal text-muted-foreground">
                      No reviews yet
                    </span>
                  )}
                </div>
              </div>
            </div>

            {sellerObj?.businessDescription && (
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                {sellerObj.businessDescription}
              </p>
            )}

            {sellerReviews.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Recent buyer feedback
                </p>
                {sellerReviews.map((review) => (
                  <div
                    key={review._id}
                    className="rounded-xl border border-border/80 bg-surface-tinted/50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink">
                        {review.reviewerName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
                        <Star className="size-3 fill-brand text-brand" />
                        {review.rating}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Listings */}
      {related.length > 0 && (
        <div className="space-y-6 border-t border-border pt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                More in {categoryName}
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink">
                Related listings
              </h2>
            </div>
            {categoryObj && (
              <Link
                href={`/categories/${categoryObj._id}`}
                className="text-sm font-semibold text-brand transition-colors hover:underline"
              >
                View all
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
