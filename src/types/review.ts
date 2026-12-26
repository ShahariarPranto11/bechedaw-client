export interface Testimonial {
  _id: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerName: string;
  reviewerImage?: string | null;
  reviewerLocation?: string;
  listingTitle?: string;
}

export interface UserReviewRecord {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string | { _id: string; name: string; businessName?: string };
  listingId:
    | string
    | { _id: string; title: string; images?: string[]; price?: number };
  rating: number;
  comment: string;
  createdAt: string;
}
