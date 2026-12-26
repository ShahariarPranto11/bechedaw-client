import type { Metadata } from "next";

import { UserOrdersView } from "@/components/dashboard/user/user-orders-view";

export const metadata: Metadata = {
  title: "My Purchases · Seller Dashboard",
};

export default function SellerPurchasesPage() {
  return <UserOrdersView />;
}
