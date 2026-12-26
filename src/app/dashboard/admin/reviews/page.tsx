import type { Metadata } from "next";

import { AdminReviewsView } from "@/components/dashboard/admin/admin-reviews-view";

export const metadata: Metadata = {
  title: "Manage Reviews · Admin Dashboard",
};

export default function AdminReviewsPage() {
  return <AdminReviewsView />;
}
