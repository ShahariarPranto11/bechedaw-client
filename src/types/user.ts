export type UserRole = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";

/** Minimal user shape exposed to the client via the auth session. */
export interface SessionUser {
  _id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  role: UserRole;
  sellerStatus?: SellerStatus | null;
}
