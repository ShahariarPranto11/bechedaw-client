"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  PackageSearch,
  RotateCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  ListingCard,
  ListingCardSkeleton,
} from "@/components/shared/listing-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategories, fetchListings } from "@/lib/api";
import type { Category } from "@/types/category";
import type {
  Listing,
  ListingCondition,
  ListingSort,
  PaginationMeta,
} from "@/types/listing";

const PAGE_LIMIT = 12;

const CONDITION_OPTIONS: { value: ListingCondition | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const SORT_OPTIONS: { value: ListingSort; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

function parseSort(raw: string | null): ListingSort {
  if (
    raw === "price_asc" ||
    raw === "price_desc" ||
    raw === "popular" ||
    raw === "newest"
  ) {
    return raw;
  }
  return "newest";
}

function parseCondition(raw: string | null): ListingCondition | "" {
  if (
    raw === "new" ||
    raw === "like-new" ||
    raw === "used" ||
    raw === "refurbished"
  ) {
    return raw;
  }
  return "";
}

function parsePage(raw: string | null): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

interface ListingsExplorerProps {
  fixedCategory?: { _id: string; name: string };
}

interface FilterControlsProps {
  fixedCategory?: { _id: string; name: string };
  categories: Category[];
  initialSearch: string;
  initialLocation: string;
  initialMinPrice: string;
  initialMaxPrice: string;
  selectedCategory: string;
  selectedCondition: ListingCondition | "";
  onApplyParams: (updates: Record<string, string | null>) => void;
  onResetAll: () => void;
  onCloseMobile?: () => void;
}

function FilterControls({
  fixedCategory,
  categories,
  initialSearch,
  initialLocation,
  initialMinPrice,
  initialMaxPrice,
  selectedCategory,
  selectedCondition,
  onApplyParams,
  onResetAll,
  onCloseMobile,
}: FilterControlsProps) {
  const [searchDraft, setSearchDraft] = useState(initialSearch);
  const [locationDraft, setLocationDraft] = useState(initialLocation);
  const [minDraft, setMinDraft] = useState(initialMinPrice);
  const [maxDraft, setMaxDraft] = useState(initialMaxPrice);

  function handleApplyTextFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApplyParams({
      search: searchDraft.trim() || null,
      location: locationDraft.trim() || null,
      minPrice: minDraft.trim() || null,
      maxPrice: maxDraft.trim() || null,
      page: "1",
    });
    onCloseMobile?.();
  }

  return (
    <form onSubmit={handleApplyTextFilters} className="space-y-6">
      {/* Search */}
      <div className="space-y-2">
        <Label
          htmlFor="filter-search"
          className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"
        >
          Search
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="filter-search"
            type="search"
            placeholder="Title or keyword…"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            className="h-10 rounded-xl bg-surface-tinted/50 pl-9 pr-3 focus-visible:bg-card"
          />
        </div>
      </div>

      {/* Category (hidden when already scoped to a category page) */}
      {!fixedCategory && (
        <div className="space-y-2">
          <Label
            htmlFor="filter-category"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"
          >
            Category
          </Label>
          <select
            id="filter-category"
            value={selectedCategory}
            onChange={(event) => {
              onApplyParams({
                category: event.target.value || null,
                page: "1",
              });
              onCloseMobile?.();
            }}
            className="h-10 w-full rounded-xl border border-input bg-surface-tinted/50 px-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/40"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
                {typeof cat.listingCount === "number"
                  ? ` (${cat.listingCount})`
                  : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Condition */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Condition
        </legend>
        <div className="flex flex-wrap gap-2">
          {CONDITION_OPTIONS.map((opt) => {
            const active = selectedCondition === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onApplyParams({
                    condition: opt.value || null,
                    page: "1",
                  });
                  onCloseMobile?.();
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200",
                  active
                    ? "border-brand bg-brand text-brand-foreground shadow-sm"
                    : "border-border bg-surface-tinted/60 text-foreground hover:border-brand/45 hover:bg-brand-soft/45 hover:text-brand",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Price range */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Price Range (BDT)
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <Label htmlFor="filter-min-price" className="sr-only">
              Minimum price
            </Label>
            <Input
              id="filter-min-price"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="Min ৳"
              value={minDraft}
              onChange={(event) => setMinDraft(event.target.value)}
              className="h-10 rounded-xl bg-surface-tinted/50 px-3 focus-visible:bg-card"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="filter-max-price" className="sr-only">
              Maximum price
            </Label>
            <Input
              id="filter-max-price"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="Max ৳"
              value={maxDraft}
              onChange={(event) => setMaxDraft(event.target.value)}
              className="h-10 rounded-xl bg-surface-tinted/50 px-3 focus-visible:bg-card"
            />
          </div>
        </div>
      </fieldset>

      {/* Location */}
      <div className="space-y-2">
        <Label
          htmlFor="filter-location"
          className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground"
        >
          Location
        </Label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="filter-location"
            type="text"
            placeholder="e.g. Dhaka, Sylhet…"
            value={locationDraft}
            onChange={(event) => setLocationDraft(event.target.value)}
            className="h-10 rounded-xl bg-surface-tinted/50 pl-9 pr-3 focus-visible:bg-card"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-border pt-4">
        <Button type="submit" variant="brand" className="h-10 flex-1 rounded-xl font-semibold">
          Apply Filters
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            onResetAll();
            onCloseMobile?.();
          }}
          className="h-10 rounded-xl px-3.5 text-xs font-semibold"
        >
          Reset
        </Button>
      </div>
    </form>
  );
}

export function ListingsExplorerSkeleton() {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="hidden w-72 shrink-0 space-y-5 rounded-2xl border border-border bg-card p-5 lg:block">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
      <div className="min-w-0 flex-1 space-y-6">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <ListingCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ListingsExplorer({ fixedCategory }: ListingsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const urlCategory = fixedCategory?._id ?? (searchParams.get("category") ?? "");
  const urlCondition = parseCondition(searchParams.get("condition"));
  const urlLocation = searchParams.get("location") ?? "";
  const urlMinPrice = searchParams.get("minPrice") ?? "";
  const urlMaxPrice = searchParams.get("maxPrice") ?? "";
  const urlSort = parseSort(searchParams.get("sort"));
  const urlPage = parsePage(searchParams.get("page"));

  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: urlPage,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 0,
  });
  const [fetchKey, setFetchKey] = useState("");
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const currentQueryKey = [
    urlSearch,
    urlCategory,
    urlCondition,
    urlLocation,
    urlMinPrice,
    urlMaxPrice,
    urlSort,
    urlPage,
    retryToken,
  ].join("|");

  const status: "loading" | "ready" | "error" =
    errorKey === currentQueryKey
      ? "error"
      : fetchKey === currentQueryKey
        ? "ready"
        : "loading";

  useEffect(() => {
    if (fixedCategory) return;
    const controller = new AbortController();
    fetchCategories({ active: true }, controller.signal)
      .then((data) => setCategories(data))
      .catch(() => {});
    return () => controller.abort();
  }, [fixedCategory]);

  useEffect(() => {
    const controller = new AbortController();

    fetchListings(
      {
        search: urlSearch,
        category: urlCategory,
        condition: urlCondition,
        location: urlLocation,
        minPrice: urlMinPrice,
        maxPrice: urlMaxPrice,
        sort: urlSort,
        page: urlPage,
        limit: PAGE_LIMIT,
      },
      controller.signal,
    )
      .then((res) => {
        setListings(res.data);
        setMeta(res.meta);
        setErrorKey(null);
        setFetchKey(currentQueryKey);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorKey(currentQueryKey);
      });

    return () => controller.abort();
  }, [
    urlSearch,
    urlCategory,
    urlCondition,
    urlLocation,
    urlMinPrice,
    urlMaxPrice,
    urlSort,
    urlPage,
    currentQueryKey,
  ]);

  const applyParams = useCallback(
    (updates: Record<string, string | null>, scrollToTop = false) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      if (fixedCategory) {
        next.delete("category");
      }
      const qs = next.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
      if (scrollToTop && typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [fixedCategory, pathname, router, searchParams],
  );

  const resetAll = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const activeCategoryName =
    fixedCategory?.name ??
    categories.find((cat) => cat._id === urlCategory)?.name ??
    urlCategory;

  const activeChips: { key: string; label: string }[] = [];
  if (urlSearch) activeChips.push({ key: "search", label: `"${urlSearch}"` });
  if (!fixedCategory && urlCategory) {
    activeChips.push({ key: "category", label: activeCategoryName });
  }
  if (urlCondition) {
    const label =
      CONDITION_OPTIONS.find((opt) => opt.value === urlCondition)?.label ??
      urlCondition;
    activeChips.push({ key: "condition", label: `Condition: ${label}` });
  }
  if (urlLocation) {
    activeChips.push({ key: "location", label: `Location: ${urlLocation}` });
  }
  if (urlMinPrice) {
    activeChips.push({ key: "minPrice", label: `Min: ৳${urlMinPrice}` });
  }
  if (urlMaxPrice) {
    activeChips.push({ key: "maxPrice", label: `Max: ৳${urlMaxPrice}` });
  }

  const filterResetKey = `${urlSearch}|${urlLocation}|${urlMinPrice}|${urlMaxPrice}`;
  const rangeStart = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const rangeEnd = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      {/* Desktop sidebar filters */}
      <aside
        aria-label="Filter listings"
        className="hidden w-72 shrink-0 rounded-2xl border border-border bg-card p-5 shadow-surface lg:sticky lg:top-24 lg:block"
      >
        <div className="mb-5 flex items-center justify-between gap-2 border-b border-border pb-3.5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-brand" />
            <h2 className="font-heading text-base font-semibold text-ink">
              Filters
            </h2>
          </div>
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold text-brand transition-colors hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        <FilterControls
          key={`desktop-${filterResetKey}`}
          fixedCategory={fixedCategory}
          categories={categories}
          initialSearch={urlSearch}
          initialLocation={urlLocation}
          initialMinPrice={urlMinPrice}
          initialMaxPrice={urlMaxPrice}
          selectedCategory={urlCategory}
          selectedCondition={urlCondition}
          onApplyParams={applyParams}
          onResetAll={resetAll}
        />
      </aside>

      {/* Main results column */}
      <div className="min-w-0 flex-1 space-y-5">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-surface sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            {/* Mobile filter trigger */}
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2 rounded-xl px-3 font-semibold lg:hidden"
                  />
                }
              >
                <SlidersHorizontal className="size-4 text-brand" />
                Filters
                {activeChips.length > 0 && (
                  <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">
                    {activeChips.length}
                  </span>
                )}
              </SheetTrigger>
              <SheetContent side="left" className="w-[88%] max-w-sm overflow-y-auto p-0">
                <SheetHeader className="border-b border-border px-5 py-4">
                  <SheetTitle className="flex items-center gap-2 font-heading text-lg font-bold text-ink">
                    <SlidersHorizontal className="size-4 text-brand" />
                    Filter Listings
                  </SheetTitle>
                </SheetHeader>
                <div className="p-5">
                  <FilterControls
                    key={`mobile-${filterResetKey}`}
                    fixedCategory={fixedCategory}
                    categories={categories}
                    initialSearch={urlSearch}
                    initialLocation={urlLocation}
                    initialMinPrice={urlMinPrice}
                    initialMaxPrice={urlMaxPrice}
                    selectedCategory={urlCategory}
                    selectedCondition={urlCondition}
                    onApplyParams={applyParams}
                    onResetAll={resetAll}
                    onCloseMobile={() => setMobileFiltersOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>

            <p className="text-sm text-muted-foreground">
              {status === "loading" ? (
                "Loading listings…"
              ) : meta.total === 0 ? (
                "No listings found"
              ) : (
                <>
                  Showing{" "}
                  <span className="font-semibold text-ink">
                    {rangeStart}–{rangeEnd}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-ink">{meta.total}</span>{" "}
                  listings
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Label
              htmlFor="listings-sort"
              className="shrink-0 text-xs font-semibold text-muted-foreground"
            >
              Sort by
            </Label>
            <select
              id="listings-sort"
              value={urlSort}
              onChange={(event) =>
                applyParams({ sort: event.target.value, page: "1" })
              }
              className="h-9 rounded-xl border border-input bg-surface-tinted/50 px-3 text-sm font-medium text-ink outline-none transition-colors focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/40"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => applyParams({ [chip.key]: null, page: "1" })}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft/60 px-3 py-1 text-xs font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-soft"
              >
                <span>{chip.label}</span>
                <X className="size-3.5 text-brand" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAll}
              className="px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-brand"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results */}
        {status === "loading" && (
          <div
            aria-busy="true"
            aria-label="Loading marketplace listings"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <ListingCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-semibold text-ink">
              Could not load listings
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Please make sure the Bechedaw API server is running and try again.
            </p>
            <Button
              type="button"
              variant="brand"
              size="lg"
              className="mt-6 h-10 rounded-xl px-5"
              onClick={() => setRetryToken((prev) => prev + 1)}
            >
              <RotateCw className="size-4" />
              Try Again
            </Button>
          </div>
        )}

        {status === "ready" && listings.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/75 px-6 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-ink-soft text-ink">
              <PackageSearch className="size-6" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-semibold text-ink">
              No matching listings found
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Try adjusting your search keywords, widening your price range, or
              clearing active filters to see more pre-owned items.
            </p>
            <Button
              type="button"
              variant="brand"
              size="lg"
              onClick={resetAll}
              className="mt-6 h-10 rounded-xl px-5 font-semibold"
            >
              Reset Filters
            </Button>
          </div>
        )}

        {status === "ready" && listings.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="flex flex-wrap items-center justify-center gap-2 pt-4"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() =>
                    applyParams({ page: String(meta.page - 1) }, true)
                  }
                  className="h-9 rounded-xl px-3 font-semibold"
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>

                {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map(
                  (pageNum) => {
                    const active = pageNum === meta.page;
                    return (
                      <Button
                        key={pageNum}
                        type="button"
                        variant={active ? "brand" : "outline"}
                        size="icon-sm"
                        aria-current={active ? "page" : undefined}
                        onClick={() =>
                          applyParams({ page: String(pageNum) }, true)
                        }
                        className="size-9 rounded-xl font-semibold"
                      >
                        {pageNum}
                      </Button>
                    );
                  },
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() =>
                    applyParams({ page: String(meta.page + 1) }, true)
                  }
                  className="h-9 rounded-xl px-3 font-semibold"
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
