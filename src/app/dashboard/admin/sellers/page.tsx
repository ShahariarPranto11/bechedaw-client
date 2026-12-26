import type { Metadata } from "next";

import { AdminSellersView } from "@/components/dashboard/admin/admin-sellers-view";

export const metadata: Metadata = {
  title: "Manage Sellers · Admin Dashboard",
};

export default function AdminSellersPage() {
  return <AdminSellersView />;
}
