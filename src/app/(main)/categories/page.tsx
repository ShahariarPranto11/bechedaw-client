import type { Metadata } from "next";

import { CategoriesDirectory } from "@/components/categories/categories-directory";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Explore pre-owned electronics, furniture, vehicles, books, fashion, and home appliances by category on Bechedaw.com.",
};

export default function CategoriesPage() {
  return (
    <section className="py-10 sm:py-12 lg:py-14">
      <div className="container-page">
        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Shop by Category
          </p>
          <h1 className="mt-1.5 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Browse Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Jump straight into moderated pre-owned listings organized across our
            most active marketplace categories.
          </p>
        </div>

        <CategoriesDirectory />
      </div>
    </section>
  );
}
