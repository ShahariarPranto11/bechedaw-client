import type { ListingCondition } from "@/types/listing";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type OrderPaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  area?: string;
  notes?: string;
}

export interface ListingSnapshot {
  title: string;
  image: string;
  price: number;
  condition: ListingCondition;
  location: string;
}

export interface PaymentRecord {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: "stripe" | "sslcommerz";
  status: "pending" | "paid" | "failed" | "refunded";
  createdAt: string;
}

export interface Order {
  _id: string;
  buyerId: string | { _id: string; name: string; email?: string; phone?: string };
  sellerId:
    | string
    | {
        _id: string;
        name: string;
        email?: string;
        businessName?: string;
        profileImage?: string | null;
      };
  listingId: string | { _id: string; title: string; images?: string[]; status?: string };
  listingSnapshot: ListingSnapshot;
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  shippingAddress: ShippingAddress;
  transactionId?: string | null;
  paymentMethod?: string | null;
  hasReview?: boolean;
  payment?: PaymentRecord | null;
  createdAt: string;
  updatedAt?: string;
}
