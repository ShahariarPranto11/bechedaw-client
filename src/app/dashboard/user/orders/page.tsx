import type { Metadata } from "next";

import { UserOrdersView } from "@/components/dashboard/user/user-orders-view";

export const metadata: Metadata = {
  title: "My Orders",
};

export default function UserOrdersPage() {
  return <UserOrdersView />;
}
