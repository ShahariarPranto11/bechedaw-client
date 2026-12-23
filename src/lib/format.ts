import type { Listing, ListingCondition } from "@/types/listing";

const bdtFormatter = new Intl.NumberFormat("en-US");

export function formatBDT(amount: number): string {
  return `৳${bdtFormatter.format(Math.round(amount))}`;
}

export const CONDITION_META: Record<
  ListingCondition,
  { label: string; className: string }
> = {
  new: {
    label: "New",
    className: "bg-ink-soft text-ink",
  },
  "like-new": {
    label: "Like New",
    className: "bg-success-soft text-success",
  },
  used: {
    label: "Used",
    className: "bg-brand-soft text-brand",
  },
  refurbished: {
    label: "Refurbished",
    className: "bg-muted text-foreground",
  },
};

export function getCategoryName(listing: Listing): string {
  if (listing.categoryName) return listing.categoryName;
  if (
    listing.categoryId &&
    typeof listing.categoryId === "object" &&
    "name" in listing.categoryId
  ) {
    return listing.categoryId.name;
  }
  return "General";
}
