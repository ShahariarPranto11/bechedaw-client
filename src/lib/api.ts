import type { Category } from "@/types/category";
import type { Listing } from "@/types/listing";
import type { Testimonial } from "@/types/review";

export function getApiBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, "");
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

export async function fetchFeaturedListings(
  signal?: AbortSignal
): Promise<Listing[]> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  return fetchJson<Listing>(
    `${baseUrl}/api/listings?featured=true&status=approved&limit=8`,
    signal
  );
}

export async function fetchPopularCategories(
  signal?: AbortSignal
): Promise<Category[]> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  return fetchJson<Category>(
    `${baseUrl}/api/categories?active=true&limit=6`,
    signal
  );
}

export async function fetchTestimonials(
  signal?: AbortSignal
): Promise<Testimonial[]> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return [];
  return fetchJson<Testimonial>(`${baseUrl}/api/reviews?limit=3`, signal);
}
