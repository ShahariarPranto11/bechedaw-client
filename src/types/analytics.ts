import type { Order } from "@/types/order";
import type { UserReviewRecord } from "@/types/review";

export interface UserAnalyticsSummary {
  totalOrders: number;
  paidOrders: number;
  deliveredOrders: number;
  pendingOrders: number;
  totalSpent: number;
  wishlistCount: number;
  totalReviews: number;
}

export interface StatusCountPoint {
  status: string;
  count: number;
}

export interface MonthlySpendPoint {
  month: string;
  spent: number;
  orders: number;
}

export interface UserAnalyticsData {
  summary: UserAnalyticsSummary;
  statusBreakdown: StatusCountPoint[];
  monthlySpending: MonthlySpendPoint[];
  recentOrders: Order[];
  recentReviews: UserReviewRecord[];
}

export interface SellerAnalyticsSummary {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  rejectedListings: number;
  totalViews: number;
  totalOrders: number;
  paidOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  deliveredOrders: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  orders: number;
}

export interface CategoryRevenuePoint {
  category: string;
  revenue: number;
  orders: number;
}

export interface SellerAnalyticsData {
  summary: SellerAnalyticsSummary;
  listingStatusBreakdown: StatusCountPoint[];
  orderStatusBreakdown: StatusCountPoint[];
  monthlyRevenue: MonthlyRevenuePoint[];
  revenueByCategory: CategoryRevenuePoint[];
  recentOrders: Order[];
}
