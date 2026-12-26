import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

const baseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : (
        process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000"
      ).replace(/\/$/, "");

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false },
        sellerStatus: { type: "string", required: false, input: false },
        profileImage: { type: "string", required: false },
        phone: { type: "string", required: false },
        address: { type: "string", required: false },
        businessName: { type: "string", required: false },
        businessDescription: { type: "string", required: false },
        isBanned: { type: "boolean", required: false, input: false },
      },
    }),
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
