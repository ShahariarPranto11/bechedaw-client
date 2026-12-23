import type { SessionUser, UserRole } from "@/types/user";

export const mainNavLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const dashboardHome: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  user: "/dashboard/user",
};

/** Role-aware links used by the navbar profile dropdown. */
export function getUserMenuLinks(user: SessionUser) {
  const base = dashboardHome[user.role];

  const ordersHref =
    user.role === "admin"
      ? "/dashboard/admin/orders"
      : user.role === "seller"
        ? "/dashboard/seller/purchases"
        : "/dashboard/user/orders";

  const profileHref =
    user.role === "admin" ? "/dashboard/admin" : `${base}/profile`;

  return {
    dashboard: base,
    myListings:
      user.role === "seller" ? "/dashboard/seller/listings" : null,
    orders: ordersHref,
    profile: profileHref,
  };
}

export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
