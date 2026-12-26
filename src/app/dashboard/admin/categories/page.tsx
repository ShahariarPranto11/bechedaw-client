import type { Metadata } from "next";

import { AdminCategoriesView } from "@/components/dashboard/admin/admin-categories-view";

export const metadata: Metadata = {
  title: "Manage Categories · Admin Dashboard",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesView />;
}
