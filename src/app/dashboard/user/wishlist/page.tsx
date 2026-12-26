import type { Metadata } from "next";

import { UserWishlistView } from "@/components/dashboard/user/user-wishlist-view";

export const metadata: Metadata = {
  title: "My Wishlist",
};

export default function UserWishlistPage() {
  return <UserWishlistView />;
}
