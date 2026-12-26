import type { Metadata } from "next";

import { UserOrderDetailView } from "@/components/dashboard/user/user-order-detail-view";

export const metadata: Metadata = {
  title: "Order Details",
};

export default async function UserOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserOrderDetailView orderId={id} />;
}
