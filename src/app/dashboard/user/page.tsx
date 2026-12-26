import type { Metadata } from "next";

import { UserOverview } from "@/components/dashboard/user/user-overview";

export const metadata: Metadata = {
  title: "Buyer Dashboard",
};

export default function UserDashboardPage() {
  return <UserOverview />;
}
