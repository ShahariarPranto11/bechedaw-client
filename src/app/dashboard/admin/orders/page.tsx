import type { Metadata } from "next";

import { AdminOrdersView } from "@/components/dashboard/admin/admin-orders-view";

export const metadata: Metadata = {
  title: "Manage Orders · Admin Dashboard",
};

export default function AdminOrdersPage() {
  return <AdminOrdersView />;
}
