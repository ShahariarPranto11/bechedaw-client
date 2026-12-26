import type { Metadata } from "next";

import { AdminUsersView } from "@/components/dashboard/admin/admin-users-view";

export const metadata: Metadata = {
  title: "Manage Users · Admin Dashboard",
};

export default function AdminUsersPage() {
  return <AdminUsersView />;
}
