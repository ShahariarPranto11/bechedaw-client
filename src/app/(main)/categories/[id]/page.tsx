import type { Metadata } from "next";

import { CategoryDetailView } from "@/components/categories/category-detail-view";

export const metadata: Metadata = {
  title: "Category Listings",
  description:
    "Browse verified pre-owned listings inside this category on Bechedaw.com.",
};

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <div className="container-page">
        <CategoryDetailView id={id} />
      </div>
    </section>
  );
}
