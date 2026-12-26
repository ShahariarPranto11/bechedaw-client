export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

export type ListingSort = "newest" | "price_asc" | "price_desc" | "popular";

export interface PopulatedCategoryRef {
  _id: string;
  name: string;
}

export interface PopulatedSellerRef {
  _id: string;
  name: string;
  sellerStatus?: string;
  profileImage?: string | null;
  image?: string | null;
  businessName?: string;
  businessDescription?: string;
  address?: string;
}

export interface SellerRatingSummary {
  averageRating: number;
  reviewCount: number;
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

export interface ListingDetail extends Listing {
  sellerRating?: SellerRatingSummary;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
