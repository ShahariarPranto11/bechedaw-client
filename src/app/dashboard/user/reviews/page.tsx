import type { Metadata } from "next";

import { UserReviewsView } from "@/components/dashboard/user/user-reviews-view";

export const metadata: Metadata = {
  title: "My Reviews",
};

export default function UserReviewsPage() {
  return <UserReviewsView />;
}
