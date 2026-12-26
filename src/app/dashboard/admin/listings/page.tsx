import type { Metadata } from "next";

import { AdminListingsView } from "@/components/dashboard/admin/admin-listings-view";

export const metadata: Metadata = {
  title: "Manage Listings · Admin Dashboard",
};

export default function AdminListingsPage() {
  return <AdminListingsView />;
}
