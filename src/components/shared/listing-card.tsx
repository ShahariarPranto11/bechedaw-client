import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { ArrowUpRight, MapPin } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CONDITION_META, formatBDT, getCategoryName } from "@/lib/format";
import type { Listing } from "@/types/listing";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80";

export function ListingCard({ listing }: { listing: Listing }) {
  const condition = CONDITION_META[listing.condition] ?? CONDITION_META.used;
  const categoryName = getCategoryName(listing);
  const imageSrc = listing.images[0] || FALLBACK_IMAGE;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-elevated">
      <Link
        href={`/listings/${listing._id}`}
        className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={imageSrc}
          alt={listing.title}
          fill
          sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm",
              condition.className
            )}
          >
            {condition.label}
          </span>
          <span className="truncate rounded-md bg-ink/80 px-2 py-0.5 text-[11px] font-medium text-primary-foreground shadow-sm backdrop-blur-sm">
            {categoryName}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link
          href={`/listings/${listing._id}`}
          className="outline-none focus-visible:underline"
        >
          <h3 className="line-clamp-1 font-heading text-base font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
            {listing.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {listing.description}
        </p>

        <p className="mb-4 mt-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-brand/80" />
          <span className="truncate">{listing.location}</span>
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/80 pt-3.5">
          <div className="min-w-0">
            <span className="block font-heading text-lg font-bold tracking-tight text-ink">
              {formatBDT(listing.price)}
            </span>
          </div>

          <Link
            href={`/listings/${listing._id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 shrink-0 gap-1 rounded-lg px-3 text-xs font-semibold text-ink transition-colors hover:border-brand/45 hover:bg-brand-soft/45 hover:text-brand"
            )}
          >
            View Details
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-surface">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Skeleton className="h-5 w-4/5 rounded-md" />
        <Skeleton className="mt-2.5 h-3.5 w-full rounded-md" />
        <Skeleton className="mt-1.5 h-3.5 w-2/3 rounded-md" />
        <Skeleton className="mt-4 h-3.5 w-2/5 rounded-md" />
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/80 pt-3.5">
          <Skeleton className="h-6 w-20 rounded-md" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
