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
