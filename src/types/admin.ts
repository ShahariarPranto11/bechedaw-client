import type { StatusCountPoint } from "@/types/analytics";
import type { Order, OrderPaymentStatus } from "@/types/order";

export interface AdminAnalyticsSummary {
  totalUsers: number;
  bannedUsers: number;
  totalSellers: number;
  approvedSellers: number;
  pendingSellers: number;
  pendingApplications: number;
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  totalOrders: number;
  paidOrders: number;
  totalRevenue: number;
  totalReviews: number;
}

export interface AdminMonthlyTrendPoint {
  month: string;
  listings: number;
  orders: number;
  revenue: number;
}

export interface PopularCategoryPoint {
  category: string;
  listings: number;
  views: number;
}

export interface AdminAnalyticsData {
  summary: AdminAnalyticsSummary;
  monthlyTrends: AdminMonthlyTrendPoint[];
  popularCategories: PopularCategoryPoint[];
  sellerApprovalBreakdown: StatusCountPoint[];
  orderStatusBreakdown: StatusCountPoint[];
  recentOrders: Order[];
}

export interface AdminUserRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  profileImage?: string | null;
  image?: string | null;
  role: "admin" | "seller" | "user";
  sellerStatus?: "pending" | "approved" | "rejected" | null;
  businessName?: string;
  businessDescription?: string;
  isBanned: boolean;
  ordersCount: number;
  listingsCount: number;
  createdAt: string;
}

export interface AdminSellerRecord extends AdminUserRecord {
  salesCount: number;
  totalRevenue: number;
}

export interface AdminSellerApplication {
  _id: string;
  userId:
    | string
    | {
        _id: string;
        name: string;
        email: string;
        role: string;
        sellerStatus?: string | null;
        profileImage?: string | null;
      };
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: { _id: string; name: string; email: string } | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface AdminTransactionRecord {
  _id: string;
  transactionId: string;
  amount: number;
  method: "stripe" | "sslcommerz";
  status: OrderPaymentStatus | "pending";
  createdAt: string;
  orderId:
    | string
    | {
        _id: string;
        status: string;
        amount: number;
        listingSnapshot?: { title?: string; image?: string };
        buyerId?: { _id: string; name: string; email?: string };
        sellerId?: {
          _id: string;
          name: string;
          email?: string;
          businessName?: string;
        };
      }
    | null;
}

export interface AdminTransactionsResponse {
  summary: {
    totalCount: number;
    paidRevenue: number;
    paidCount: number;
    refundedAmount: number;
    refundedCount: number;
    failedCount: number;
  };
  transactions: AdminTransactionRecord[];
}

export interface AdminReviewRecord {
  _id: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerId:
    | string
    | { _id: string; name: string; email?: string; profileImage?: string | null };
  sellerId:
    | string
    | { _id: string; name: string; email?: string; businessName?: string };
  listingId:
    | string
    | { _id: string; title: string; images?: string[]; price?: number };
}
