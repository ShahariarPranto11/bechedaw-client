export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

export interface PopulatedCategoryRef {
  _id: string;
  name: string;
}

export interface PopulatedSellerRef {
  _id: string;
  name: string;
  sellerStatus?: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string | PopulatedCategoryRef;
  categoryName?: string;
  condition: ListingCondition;
  location: string;
  sellerId: string | PopulatedSellerRef;
  sellerName?: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
}
