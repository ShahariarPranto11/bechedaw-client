import type {
  AdminAnalyticsData,
  AdminReviewRecord,
  AdminSellerApplication,
  AdminSellerRecord,
  AdminTransactionsResponse,
  AdminUserRecord,
} from "@/types/admin";
import type { SellerAnalyticsData, UserAnalyticsData } from "@/types/analytics";
import type { Category } from "@/types/category";
import type {
  Listing,
  ListingCondition,
  ListingDetail,
  ListingSort,
  PaginationMeta,
} from "@/types/listing";
import type { Order, OrderStatus, PaymentRecord, ShippingAddress } from "@/types/order";
import type { Testimonial, UserReviewRecord } from "@/types/review";
import type { SellerApplication } from "@/types/seller-application";

export function getApiBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

function requireApiBaseUrl(): string {
  // In the browser, route through Next.js same-origin /api rewrite proxy
  // so auth cookies are first-party and never blocked by third-party cookie rules.
  if (typeof window !== "undefined") return "";
  return getApiBaseUrl() || "http://localhost:5000";
}

function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data: unknown }).data)
  ) {
    return (payload as { data: T[] }).data;
  }
  return [];
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T[]> {
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  const json: unknown = await response.json();
  return unwrapList<T>(json);
}

/* -------------------------------------------------------------------------- */
/*                               Homepage feeds                               */
/* -------------------------------------------------------------------------- */

export async function fetchFeaturedListings(
  signal?: AbortSignal,
): Promise<Listing[]> {
  if (!getApiBaseUrl()) return [];
  const baseUrl = requireApiBaseUrl();
  return fetchJson<Listing>(
    `${baseUrl}/api/listings?featured=true&status=approved&limit=6`,
    signal,
  );
}

export async function fetchPopularCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  if (!getApiBaseUrl()) return [];
  const baseUrl = requireApiBaseUrl();
  return fetchJson<Category>(
    `${baseUrl}/api/categories?active=true&limit=6`,
    signal,
  );
}

export async function fetchTestimonials(
  signal?: AbortSignal,
): Promise<Testimonial[]> {
  if (!getApiBaseUrl()) return [];
  const baseUrl = requireApiBaseUrl();
  return fetchJson<Testimonial>(`${baseUrl}/api/reviews?limit=3`, signal);
}

/* -------------------------------------------------------------------------- */
/*                                  Listings                                  */
/* -------------------------------------------------------------------------- */

export interface ListingQueryParams {
  search?: string;
  category?: string;
  condition?: ListingCondition | "";
  location?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  sort?: ListingSort;
  page?: number;
  limit?: number;
  featured?: boolean;
  sellerId?: string;
}

export async function fetchListings(
  params: ListingQueryParams = {},
  signal?: AbortSignal,
): Promise<{ data: Listing[]; meta: PaginationMeta }> {
  const baseUrl = requireApiBaseUrl();
  const query = new URLSearchParams();

  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.category?.trim()) query.set("category", params.category.trim());
  if (params.condition) query.set("condition", params.condition);
  if (params.location?.trim()) query.set("location", params.location.trim());
  if (params.minPrice !== undefined && String(params.minPrice).trim() !== "") {
    query.set("minPrice", String(params.minPrice).trim());
  }
  if (params.maxPrice !== undefined && String(params.maxPrice).trim() !== "") {
    query.set("maxPrice", String(params.maxPrice).trim());
  }
  if (params.sort) query.set("sort", params.sort);
  if (params.page && params.page > 0) query.set("page", String(params.page));
  if (params.limit && params.limit > 0) query.set("limit", String(params.limit));
  if (params.featured) query.set("featured", "true");
  if (params.sellerId?.trim()) query.set("sellerId", params.sellerId.trim());

  const qs = query.toString();
  const response = await fetch(
    `${baseUrl}/api/listings${qs ? `?${qs}` : ""}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch listings (${response.status})`);
  }

  const payload = (await response.json()) as {
    data?: Listing[];
    meta?: PaginationMeta;
  };

  return {
    data: Array.isArray(payload.data) ? payload.data : [],
    meta: payload.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 12,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function fetchListingById(
  id: string,
  signal?: AbortSignal,
): Promise<ListingDetail | null> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/listings/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal,
    },
  );

  if (response.status === 404 || response.status === 400) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to load listing (${response.status})`);
  }

  const payload = (await response.json()) as { data?: ListingDetail };
  return payload.data ?? null;
}

/* -------------------------------------------------------------------------- */
/*                                 Categories                                 */
/* -------------------------------------------------------------------------- */

export async function fetchCategories(
  options: { active?: boolean; limit?: number } = {},
  signal?: AbortSignal,
): Promise<Category[]> {
  const baseUrl = requireApiBaseUrl();
  const query = new URLSearchParams();
  if (options.active) query.set("active", "true");
  if (options.limit && options.limit > 0) {
    query.set("limit", String(options.limit));
  }
  const qs = query.toString();
  return fetchJson<Category>(
    `${baseUrl}/api/categories${qs ? `?${qs}` : ""}`,
    signal,
  );
}

export async function fetchCategoryById(
  id: string,
  signal?: AbortSignal,
): Promise<Category | null> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/categories/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    },
  );

  if (response.status === 404 || response.status === 400) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to load category (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Category };
  return payload.data ?? null;
}

/* -------------------------------------------------------------------------- */
/*                                  Reviews                                   */
/* -------------------------------------------------------------------------- */

export async function fetchReviews(
  params: { sellerId?: string; listingId?: string; limit?: number } = {},
  signal?: AbortSignal,
): Promise<Testimonial[]> {
  const baseUrl = requireApiBaseUrl();
  const query = new URLSearchParams();
  if (params.sellerId) query.set("sellerId", params.sellerId);
  if (params.listingId) query.set("listingId", params.listingId);
  if (params.limit && params.limit > 0) {
    query.set("limit", String(params.limit));
  }
  const qs = query.toString();
  return fetchJson<Testimonial>(
    `${baseUrl}/api/reviews${qs ? `?${qs}` : ""}`,
    signal,
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Wishlist                                  */
/* -------------------------------------------------------------------------- */

export async function fetchMyWishlist(
  signal?: AbortSignal,
): Promise<Listing[]> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/users/me/wishlist`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load wishlist (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Listing[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function toggleWishlistItem(
  listingId: string,
): Promise<{ saved: boolean; wishlist: string[] }> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/users/me/wishlist/${encodeURIComponent(listingId)}`,
    {
      method: "POST",
      headers: { Accept: "application/json" },
      credentials: "include",
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    saved?: boolean;
    wishlist?: string[];
    message?: string;
  } | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Failed to update wishlist.");
  }

  return {
    saved: Boolean(payload.saved),
    wishlist: Array.isArray(payload.wishlist) ? payload.wishlist : [],
  };
}

/* -------------------------------------------------------------------------- */
/*                            Seller Applications                             */
/* -------------------------------------------------------------------------- */

export async function fetchMySellerApplication(
  signal?: AbortSignal,
): Promise<SellerApplication | null> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/seller-applications/me`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load application (${response.status})`);
  }

  const payload = (await response.json()) as {
    data?: SellerApplication | null;
  };
  return payload.data ?? null;
}

export async function submitSellerApplication(input: {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
}): Promise<SellerApplication> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/seller-applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: SellerApplication;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(
      payload?.message || "Could not submit your seller application.",
    );
  }

  return payload.data;
}

/* -------------------------------------------------------------------------- */
/*                         Profile, Orders & Payments                         */
/* -------------------------------------------------------------------------- */

export interface UserProfileRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  profileImage?: string | null;
  businessName?: string;
  businessDescription?: string;
}

export async function fetchMyProfile(
  signal?: AbortSignal,
): Promise<UserProfileRecord | null> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/users/me`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) return null;
  const payload = (await response.json()) as { data?: UserProfileRecord };
  return payload.data ?? null;
}

export async function createCheckoutSession(input: {
  listingId: string;
  shippingAddress: ShippingAddress;
}): Promise<{
  checkoutUrl: string;
  sessionId: string;
  orderId: string;
  amount: number;
}> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/payments/create-checkout-session`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: {
      checkoutUrl: string;
      sessionId: string;
      orderId: string;
      amount: number;
    };
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data?.checkoutUrl) {
    throw new Error(
      payload?.message || "Could not start payment checkout. Please try again.",
    );
  }

  return payload.data;
}

export async function verifyPaymentSession(input: {
  sessionId: string;
  orderId: string;
}): Promise<{ order: Order; payment: PaymentRecord | null }> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/payments/verify-session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: { order: Order; payment: PaymentRecord | null };
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data?.order) {
    throw new Error(
      payload?.message || "Payment verification failed. Please try again.",
    );
  }

  return payload.data;
}

export async function cancelPendingOrder(orderId: string): Promise<Order> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ status: "cancelled" }),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: Order;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not cancel the pending order.");
  }

  return payload.data;
}

/* -------------------------------------------------------------------------- */
/*                    User Dashboard, Orders, Reviews & Profile               */
/* -------------------------------------------------------------------------- */

export async function fetchUserAnalytics(
  signal?: AbortSignal,
): Promise<UserAnalyticsData> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/analytics/user`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load analytics (${response.status})`);
  }

  const payload = (await response.json()) as { data?: UserAnalyticsData };
  if (!payload.data) {
    throw new Error("Empty analytics response.");
  }
  return payload.data;
}

export async function fetchMyPurchases(
  signal?: AbortSignal,
): Promise<Order[]> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/orders/my-purchases`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load orders (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Order[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function fetchOrderById(
  orderId: string,
  signal?: AbortSignal,
): Promise<(Order & { review?: UserReviewRecord | null }) | null> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal,
    },
  );

  if (response.status === 404 || response.status === 400) {
    return null;
  }

  if (response.status === 403) {
    throw new Error("You do not have permission to view this order.");
  }

  if (!response.ok) {
    throw new Error(`Failed to load order (${response.status})`);
  }

  const payload = (await response.json()) as {
    data?: Order & { review?: UserReviewRecord | null };
  };
  return payload.data ?? null;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<Order> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ status }),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: Order;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not update order status.");
  }

  return payload.data;
}

export async function fetchMyReviews(
  signal?: AbortSignal,
): Promise<UserReviewRecord[]> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/reviews/me`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load reviews (${response.status})`);
  }

  const payload = (await response.json()) as { data?: UserReviewRecord[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function createReview(input: {
  orderId: string;
  rating: number;
  comment: string;
}): Promise<UserReviewRecord> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: UserReviewRecord;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not submit your review.");
  }

  return payload.data;
}

export async function updateMyProfile(input: {
  name?: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
}): Promise<UserProfileRecord> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/users/me`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: UserProfileRecord;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not update your profile.");
  }

  return payload.data;
}

/* -------------------------------------------------------------------------- */
/*                    Seller Dashboard: Listings, Sales & Analytics           */
/* -------------------------------------------------------------------------- */

export async function fetchSellerAnalytics(
  signal?: AbortSignal,
): Promise<SellerAnalyticsData> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/analytics/seller`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load seller analytics (${response.status})`);
  }

  const payload = (await response.json()) as { data?: SellerAnalyticsData };
  if (!payload.data) {
    throw new Error("Empty seller analytics response.");
  }
  return payload.data;
}

export async function fetchMyListings(
  status?: string,
  signal?: AbortSignal,
): Promise<Listing[]> {
  const baseUrl = requireApiBaseUrl();
  const query =
    status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  const response = await fetch(`${baseUrl}/api/listings/mine${query}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load your listings (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Listing[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function fetchMyListingById(
  id: string,
  signal?: AbortSignal,
): Promise<Listing | null> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/listings/mine/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal,
    },
  );

  if (response.status === 404 || response.status === 400) {
    return null;
  }

  if (response.status === 403) {
    throw new Error("You do not have permission to edit this listing.");
  }

  if (!response.ok) {
    throw new Error(`Failed to load listing (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Listing };
  return payload.data ?? null;
}

export interface UpsertListingInput {
  title: string;
  description: string;
  categoryId: string;
  condition: ListingCondition;
  price: number;
  location: string;
  images: string[];
}

export async function createListing(
  input: UpsertListingInput,
): Promise<Listing> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/listings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: Listing;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not create listing.");
  }

  return payload.data;
}

export async function updateListing(
  id: string,
  input: Partial<UpsertListingInput>,
): Promise<Listing> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/listings/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: Listing;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not update listing.");
  }

  return payload.data;
}

export async function deleteListing(id: string): Promise<void> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/listings/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Accept: "application/json" },
      credentials: "include",
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Could not delete listing.");
  }
}

export async function fetchMySales(signal?: AbortSignal): Promise<Order[]> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/orders/my-sales`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load your sales (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Order[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

/* -------------------------------------------------------------------------- */
/*                    Admin Dashboard: Analytics & Management                 */
/* -------------------------------------------------------------------------- */

export async function fetchAdminAnalytics(
  signal?: AbortSignal,
): Promise<AdminAnalyticsData> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/analytics/admin`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load admin analytics (${response.status})`);
  }

  const payload = (await response.json()) as { data?: AdminAnalyticsData };
  if (!payload.data) throw new Error("Empty admin analytics response.");
  return payload.data;
}

export async function fetchAdminUsers(
  params: { search?: string; role?: string } = {},
  signal?: AbortSignal,
): Promise<AdminUserRecord[]> {
  const baseUrl = requireApiBaseUrl();
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.role && params.role !== "all") query.set("role", params.role);
  const qs = query.toString();

  const response = await fetch(
    `${baseUrl}/api/admin/users${qs ? `?${qs}` : ""}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load users (${response.status})`);
  }

  const payload = (await response.json()) as { data?: AdminUserRecord[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function toggleAdminUserBan(
  userId: string,
  isBanned: boolean,
): Promise<AdminUserRecord> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/admin/users/${encodeURIComponent(userId)}/ban`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ isBanned }),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: AdminUserRecord;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not update user status.");
  }
  return payload.data;
}

export async function promoteUserToSeller(
  userId: string,
): Promise<AdminUserRecord> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/admin/users/${encodeURIComponent(userId)}/promote`,
    {
      method: "PATCH",
      headers: { Accept: "application/json" },
      credentials: "include",
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: AdminUserRecord;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not promote user.");
  }
  return payload.data;
}

export async function fetchAdminSellers(
  status?: string,
  signal?: AbortSignal,
): Promise<{
  sellers: AdminSellerRecord[];
  applications: AdminSellerApplication[];
}> {
  const baseUrl = requireApiBaseUrl();
  const qs =
    status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  const response = await fetch(`${baseUrl}/api/admin/sellers${qs}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load sellers (${response.status})`);
  }

  const payload = (await response.json()) as {
    data?: {
      sellers?: AdminSellerRecord[];
      applications?: AdminSellerApplication[];
    };
  };
  return {
    sellers: Array.isArray(payload.data?.sellers) ? payload.data.sellers : [],
    applications: Array.isArray(payload.data?.applications)
      ? payload.data.applications
      : [],
  };
}

export async function updateAdminSellerStatus(
  sellerId: string,
  sellerStatus: "approved" | "rejected" | "pending",
): Promise<void> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/admin/sellers/${encodeURIComponent(sellerId)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ sellerStatus }),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Could not update seller status.");
  }
}

export async function reviewSellerApplication(
  applicationId: string,
  status: "approved" | "rejected",
): Promise<void> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/admin/seller-applications/${encodeURIComponent(applicationId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ status }),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Could not review application.");
  }
}

export async function fetchAdminListings(
  params: { search?: string; status?: string; sort?: string } = {},
  signal?: AbortSignal,
): Promise<Listing[]> {
  const baseUrl = requireApiBaseUrl();
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.sort) query.set("sort", params.sort);
  const qs = query.toString();

  const response = await fetch(
    `${baseUrl}/api/admin/listings${qs ? `?${qs}` : ""}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load listings (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Listing[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function moderateAdminListing(
  listingId: string,
  input: { status?: string; isFeatured?: boolean },
): Promise<Listing> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/admin/listings/${encodeURIComponent(listingId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: Listing;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not update listing.");
  }
  return payload.data;
}

export async function deleteAdminListing(listingId: string): Promise<void> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/admin/listings/${encodeURIComponent(listingId)}`,
    {
      method: "DELETE",
      headers: { Accept: "application/json" },
      credentials: "include",
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Could not remove listing.");
  }
}

export async function createAdminCategory(input: {
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}): Promise<Category> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: Category;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not create category.");
  }
  return payload.data;
}

export async function updateAdminCategory(
  categoryId: string,
  input: {
    name?: string;
    description?: string;
    image?: string;
    isActive?: boolean;
  },
): Promise<Category> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/categories/${encodeURIComponent(categoryId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: Category;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(payload?.message || "Could not update category.");
  }
  return payload.data;
}

export async function deleteAdminCategory(categoryId: string): Promise<void> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/categories/${encodeURIComponent(categoryId)}`,
    {
      method: "DELETE",
      headers: { Accept: "application/json" },
      credentials: "include",
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Could not delete category.");
  }
}

export async function fetchAdminOrders(
  params: { search?: string; status?: string; paymentStatus?: string } = {},
  signal?: AbortSignal,
): Promise<Order[]> {
  const baseUrl = requireApiBaseUrl();
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status && params.status !== "all") query.set("status", params.status);
  if (params.paymentStatus && params.paymentStatus !== "all") {
    query.set("paymentStatus", params.paymentStatus);
  }
  const qs = query.toString();

  const response = await fetch(
    `${baseUrl}/api/admin/orders${qs ? `?${qs}` : ""}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to load orders (${response.status})`);
  }

  const payload = (await response.json()) as { data?: Order[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function fetchAdminTransactions(
  status?: string,
  signal?: AbortSignal,
): Promise<AdminTransactionsResponse> {
  const baseUrl = requireApiBaseUrl();
  const qs =
    status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  const response = await fetch(`${baseUrl}/api/admin/transactions${qs}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load transactions (${response.status})`);
  }

  const payload = (await response.json()) as { data?: AdminTransactionsResponse };
  if (!payload.data) throw new Error("Empty transactions response.");
  return payload.data;
}

export async function fetchAdminReviews(
  signal?: AbortSignal,
): Promise<AdminReviewRecord[]> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/admin/reviews`, {
    method: "GET",
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load reviews (${response.status})`);
  }

  const payload = (await response.json()) as { data?: AdminReviewRecord[] };
  return Array.isArray(payload.data) ? payload.data : [];
}

export async function deleteAdminReview(reviewId: string): Promise<void> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/admin/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "DELETE",
      headers: { Accept: "application/json" },
      credentials: "include",
    },
  );

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "Could not remove review.");
  }
}

/* -------------------------------------------------------------------------- */
/*                     Challenge 1: Bechedaw AI Assistant                     */
/* -------------------------------------------------------------------------- */

export interface AssistantRecommendedListing {
  _id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  categoryName: string;
  image: string;
}

export interface AssistantReplyPayload {
  reply: string;
  recommendations: AssistantRecommendedListing[];
}

export async function askBechedawAssistant(input: {
  message: string;
  history?: { role: "user" | "assistant"; content: string }[];
}): Promise<AssistantReplyPayload> {
  const baseUrl = requireApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/ai/assistant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: AssistantReplyPayload;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.data) {
    throw new Error(
      payload?.message ||
        "Bechedaw Assistant is unavailable right now. Please try again.",
    );
  }

  return payload.data;
}
