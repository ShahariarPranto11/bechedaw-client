import type { Category } from "@/types/category";
import type {
  Listing,
  ListingCondition,
  ListingDetail,
  ListingSort,
  PaginationMeta,
} from "@/types/listing";
import type { Order, PaymentRecord, ShippingAddress } from "@/types/order";
import type { Testimonial } from "@/types/review";
import type { SellerApplication } from "@/types/seller-application";

export function getApiBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

function requireApiBaseUrl(): string {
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
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  return fetchJson<Listing>(
    `${baseUrl}/api/listings?featured=true&status=approved&limit=8`,
    signal,
  );
}

export async function fetchPopularCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  return fetchJson<Category>(
    `${baseUrl}/api/categories?active=true&limit=6`,
    signal,
  );
}

export async function fetchTestimonials(
  signal?: AbortSignal,
): Promise<Testimonial[]> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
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
