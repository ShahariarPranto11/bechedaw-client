<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Bechedaw.com — Agent Guide & Project Blueprint

This repository (`bechedaw-client`) is the **Next.js (App Router)** frontend for **Bechedaw.com**, a full-stack, role-based community marketplace for buying and selling pre-owned goods. Follow this document as the single source of truth for architecture, features, routes, security rules, and deliverables.

---

## 1. Tech Stack & Repo Conventions

### Frontend (`bechedaw-client`)
- **Framework**: Next.js 16 (App Router), React 19, TypeScript (`src/` directory, `@/*` alias).
- **Styling & UI**: Tailwind CSS v4, ShadCN UI (`base-nova` style using `@base-ui/react` primitives in `src/components/ui/`), `lucide-react` icons.
- **Charts**: `recharts` (installed) + `src/components/ui/chart.tsx`.
- **Animations**: Framer Motion / `motion` (install when implementing animations).
- **Auth Client**: BetterAuth client (`better-auth`) integrated with JWT token handling and session persistence across page reloads.
- **Notifications**: Toast notifications (`src/components/ui/toast.tsx` or Sonner).

### Backend (Separate Server Repo — API Contract)
- **Server**: Express.js + MongoDB (Modular Pattern, TypeScript/JavaScript).
- **Auth**: BetterAuth with MongoDB Adapter + JWT verification middleware + RBAC middleware.
- **Payments**: Stripe or SSLCommerz (server-side verification, server-authoritative pricing).
- **AI**: Google Gemini API (or equivalent) called strictly from the backend.

### Environment Variables & Security
- Never hardcode secrets, API keys, or backend URLs. Use `.env.local` (`NEXT_PUBLIC_*` only for safe public client config).
- AI keys, MongoDB credentials, JWT secrets, and payment gateway secrets must live **only** in backend environment variables.

---

## 2. Roles, Permissions & Core Workflows

### Three Stakeholders (RBAC)
1. **`user` (Buyer)**: Default active account on "Buy" registration. Browses, buys, saves wishlist items, tracks orders, marks shipped orders as delivered, leaves reviews, and can apply to become a seller.
2. **`seller`**: Created via "Sell" registration (`sellerStatus: "pending"`) or admin promotion / approved application (`sellerStatus: "approved"`).
   - **Pending sellers** can log in and use buyer features, **cannot** create listings or access seller-only dashboard/APIs (show a dedicated pending status page on `/dashboard/seller`).
   - **Approved sellers** can manage listings, manage sales, and also act as buyers (My Purchases).
3. **`admin`**: Full platform oversight — manages users, sellers & seller applications, listings (approve/reject/feature/remove), categories, orders, transactions, reviews, and platform-wide analytics.

### Key Workflows
- **Seller Registration / Upgrade**:
  - Register with "I want to Sell" → `role: "seller"`, `sellerStatus: "pending"` → Admin approves/rejects.
  - Existing `user` submits `/become-seller` or `/dashboard/user/become-seller` (business name, description, NID/document) → stored in `sellerApplications` (`status: "pending"`) → Admin approves (`role: "seller"`, `sellerStatus: "approved"`) or rejects (user stays `user` and gets notified).
- **Listing Lifecycle**: Seller creates listing → `status: "pending"` → Admin approves (`approved`/`active`) or rejects (`rejected`) → Publicly visible only when approved → Marks `sold` when purchased.
- **Order & Payment Lifecycle**:
  - Buyer clicks **Buy Now** → Checkout (confirm shipping details) → Payment gateway (Stripe/SSLCommerz) → Backend callback verifies payment server-side → Creates `payments` record with unique `transactionId` → Updates order to `paymentStatus: "paid"` and `status: "confirmed"`.
  - Seller marks order `shipped` → Buyer marks order `delivered` → Buyer can leave **one** review for that delivered order.
  - Order `status` (`pending | confirmed | shipped | delivered | cancelled | refunded`) and `paymentStatus` (`unpaid | paid | failed | refunded`) are tracked separately.
- **Strict Rules**:
  - Never trust frontend-supplied prices; backend always fetches final amount from DB.
  - Prevent duplicate payments on the same order and block payment for cancelled/invalid orders.
  - Prevent duplicate reviews per order and only allow reviews on `delivered` orders.
  - Deleting a listing with existing orders must not corrupt historical order records.
  - Prevent deleting categories that have listings attached.
  - Refreshing any route (including private dashboard routes) must **never** 404 or redirect an authenticated user to `/login`.

---

## 3. Data Model Reference (MongoDB Collections)

Use these field structures when typing API responses and building forms:

1. **`users`**: `_id`, `name`, `email`, `password`, `profileImage`, `phone`, `address`, `role` (`admin | user | seller`), `sellerStatus` (`pending | approved | rejected`), `businessName`, `businessDescription`, `isBanned`, `wishlist` (listing IDs), `createdAt`, `updatedAt`.
2. **`categories`**: `_id`, `name`, `description`, `image`, `isActive`, `createdAt`.
3. **`listings`**: `_id`, `title`, `description`, `images[]`, `price`, `categoryId`, `condition` (`new | like-new | used | refurbished`), `location`, `sellerId`, `status` (`pending | approved | rejected | sold | active`), `isFeatured`, `views`, `createdAt`, `updatedAt`.
4. **`orders`**: `_id`, `buyerId`, `sellerId`, `listingId`, `amount`, `status` (`pending | confirmed | shipped | delivered | cancelled | refunded`), `paymentStatus` (`unpaid | paid | failed | refunded`), `shippingAddress`, `createdAt`, `updatedAt`.
5. **`payments`**: `_id`, `orderId`, `transactionId` (unique), `amount`, `method`, `status` (`pending | paid | failed | refunded`), `gatewayResponse`, `createdAt`.
6. **`reviews`**: `_id`, `orderId` (unique), `reviewerId`, `sellerId`, `listingId`, `rating` (1–5), `comment`, `createdAt`.
7. **`sellerApplications`**: `_id`, `userId`, `businessName`, `businessDescription`, `nidOrDocument`, `status` (`pending | approved | rejected`), `reviewedBy`, `reviewedAt`, `createdAt`.

---

## 4. Layout, Navigation & Route Map

### Global Layout
- **Navbar** (responsive with mobile hamburger menu):
  - Bechedaw.com logo & name.
  - Links: `Home`, `Browse Listings`, `Categories`, `About Us`, `Contact`.
  - Product search bar.
  - Unauthenticated: `Login` and `Register` buttons.
  - Authenticated: User profile avatar + dropdown menu:
    - Role-specific **Dashboard** link
    - **My Listings** (sellers only)
    - **My Orders**
    - **Profile Settings**
    - **Logout**
- **Footer**:
  - Logo + short description, quick links, important pages (`About Us`, `Contact`, `Terms`), contact info, social media links (**use the new X logo, NOT the old Twitter bird**), copyright, and newsletter subscription UI.

### Public & Auth Routes
- `/` — **Home Page**
  1. Hero section ("Start Selling" primary CTA, "Explore Listings" secondary CTA).
  2. Featured Listings (dynamic from API; skeleton loader + empty state; equal-height cards showing image, title, short description, price, category, condition badge, location, View Details button).
  3. How Bechedaw.com Works (4 steps with icons/illustrations).
  4. Popular Categories (interactive cards: Electronics, Furniture, Vehicles, Books, Fashion, Home Appliances, etc.).
  5. Why Choose Bechedaw.com? (Verified Sellers, Moderated Listings, Secure Payments, Community Reviews, AI Shopping Assistant).
  6. Dynamic Customer Testimonials (if available) + Sell CTA section.
  7. Smooth scrolling, Framer Motion/Motion animations, hover feedback.
- `/listings` — **Browse Listings** (Challenge 2: backend search, category/price/condition/location filters, sorting, pagination with ≥ 2 pages).
- `/listings/[id]` — **Listing Details** (images, specs, seller trust score/reviews, wishlist toggle, Buy Now → checkout).
- `/categories` & `/categories/[id]` — **Category Pages**.
- `/about` — **About Us**.
- `/contact` — **Contact**.
- `/login` — **Login** (email/password, optional Google login, clear error states).
- `/register` — **Register** (name, email, password [min 6 chars, ≥1 uppercase, ≥1 lowercase], profile image, role choice: Buy or Sell).
- `/become-seller` — **Become a Seller** (upgrade flow for existing users).
- `/checkout/[listingId]` (or `/checkout`) — **Checkout & Payment** (shipping confirmation + Stripe/SSLCommerz redirect & callback handling).
- `/unauthorized` — **Unauthorized Access Page** (with return-to-home button).
- `src/app/not-found.tsx` — **Custom 404 Page** (with return-to-home button).

### Dashboard Routes (Shared Responsive Sidebar, Header, Profile Section, Full-Width Layout)

#### User (Buyer) Dashboard (`/dashboard/user`)
- `/dashboard/user` — Overview (Total Orders, Total Spent, Wishlist Count, Recent Orders, Recent Reviews, analytics charts).
- `/dashboard/user/orders` — My Orders (order ID, listing, amount, payment status, order status, details, mark delivered, leave review, optional receipt download).
- `/dashboard/user/orders/[id]` — Order Details (listing, seller info, timeline, Mark as Delivered, Leave a Review, Download Receipt).
- `/dashboard/user/reviews` — My Reviews (list submitted reviews; review only delivered orders once).
- `/dashboard/user/become-seller` — Seller application form / status view (redirect to seller dashboard if approved).
- `/dashboard/user/profile` — Profile management (name, profile image, phone, address).
- *(Optional/Distinction)* `/dashboard/user/wishlist` — Saved listings & price-drop alerts.

#### Seller Dashboard (`/dashboard/seller`)
> Gate: Only `sellerStatus === "approved"` may access. Pending/rejected sellers see a clear status page.
- `/dashboard/seller` — Overview (Total Listings by status, Total Orders Received, Total Sales Revenue, Pending Shipments, Recent Orders, revenue/order charts).
- `/dashboard/seller/listings` — My Listings (title, price, status, views, created date, edit/delete with confirmation dialog).
- `/dashboard/seller/listings/create` — Create Listing (title, description, category, condition, price, location, images → saved as `pending`).
- `/dashboard/seller/listings/[id]/edit` — Edit Listing (handle listings with confirmed orders carefully).
- `/dashboard/seller/sales` — My Sales (buyer info, amount, payment status, order status, mark as shipped/delivered).
- `/dashboard/seller/purchases` — My Purchases (seller acting as buyer; same features as User My Orders).
- `/dashboard/seller/profile` — Business name, business description, contact info, profile image.

#### Admin Dashboard (`/dashboard/admin`)
- `/dashboard/admin` — Overview (MongoDB aggregation stats: Total Users, Total Sellers [pending+approved], Total Listings [active/pending/sold], Total Orders, Total Revenue, Monthly listing/order/revenue trends, popular categories, seller approval trends).
- `/dashboard/admin/users` — Manage Users (search by name/email, view details & orders, ban/unban, promote to seller).
- `/dashboard/admin/sellers` — Manage Sellers (filter by `sellerStatus`, review pending applications, approve/reject, suspend/ban, inspect listings & sales).
- `/dashboard/admin/listings` — Manage Listings (search, filter, sort, approve/reject pending, feature/unfeature, remove inappropriate).
- `/dashboard/admin/categories` — Manage Categories (full CRUD; block deleting categories with attached listings).
- `/dashboard/admin/orders` — Manage Orders (search by order ID/user, filter by status/paymentStatus/date, view details, handle refunds).
- `/dashboard/admin/transactions` — Manage Transactions (transaction ID, order ID, buyer, seller, amount, method, status, revenue overview).
- `/dashboard/admin/reviews` — Manage Reviews (view all, remove abusive/fraudulent reviews).

---

## 5. Mandatory Challenges

1. **Challenge 1 — Bechedaw Assistant (AI Shopping Assistant)**:
   - Floating or dedicated conversational chat UI accessible across the storefront.
   - Calls backend Gemini endpoint only (never expose AI API keys on the frontend).
   - Recommends **real** platform listings based on natural language queries (e.g., *"used iPhone under 30,000 BDT in Dhaka"*), explains conditions/categories/buying/selling/payments/reviews, and **never invents** listings, prices, or availability.
   - Must show loading indicators and handle API errors gracefully.
2. **Challenge 2 — Advanced Search, Filtering, Sorting & Pagination**:
   - Search by title & description; filter by category, min/max price, condition, location; sort by price (asc/desc), newest, popularity (`views`); paginate (minimum 2 pages).
   - **All** query logic must run via backend MongoDB query operators (never client-side filtering of preloaded arrays).
3. **Challenge 3 — JWT & Role-Based Authorization (BetterAuth)**:
   - Maintain BetterAuth session + JWT; attach token to protected API requests.
   - Enforce route guards on frontend and JWT + role middleware on backend.
   - Block pending sellers from seller APIs; prevent IDOR (accessing other users'/sellers' resources).
4. **Challenge 4 — Advanced Analytics (MongoDB Aggregation Pipelines)**:
   - Render backend-aggregated stats and charts (`recharts`) across User, Seller, and Admin dashboards (`$match`, `$group`, `$project`, `$lookup`, `$sort`). Do not compute aggregates on the frontend.

---

## 6. UI/UX & Engineering Quality Standards

- **Unique Visual Identity**: Cohesive marketplace palette, strong contrast, clean typography, consistent spacing, border radius, and shadows. Avoid generic templates, excessive gradients, or cluttered UI.
- **Card & Grid Uniformity**: Equal height/width cards and consistent image aspect ratios across all listing and category grids.
- **States & Feedback**:
  - Skeleton loaders / spinners for data fetching, auth, listing creation, and payment processing (no blank screens).
  - Meaningful empty states, error states, and confirmation dialogs for destructive actions (delete listing, cancel order, ban user, etc.).
  - Toast notifications for all CRUD, auth, approval, order, and payment events.
- **Form Validation**: Validate on both frontend and backend with clear inline messages (password rules, price > 0, required images & category, etc.).
- **Responsiveness**: Mobile, tablet, and desktop support including scrollable/adaptive dashboard tables, charts, forms, and sidebars.

---

## 7. Optional Features (Distinction)

Aim to include 2–5 of these after core requirements are solid:
- **Wishlist / Save for Later** (with price-drop notifications).
- **PDF Invoice / Receipt Generation** for paid orders.
- **Featured Listings** promotion workflow.
- **Real-Time Messaging** between buyer and seller on a listing.
- **Email Notifications** for orders, payments, listing approvals, and seller application decisions.

---

## 8. Deliverables & Completion Checklist

- [ ] **Git History**: At least **20 meaningful commits** in `bechedaw-client` and **12 meaningful commits** in the server repo with descriptive messages.
- [ ] **README.md**: Include project name, purpose, live URL, key features, test credentials for all 3 roles (`admin`, `seller`, `user`), and npm packages used.
- [ ] **Production Verification**:
  - Live site loads cleanly with zero console/runtime errors.
  - Zero CORS, 404, or 504 errors against production API.
  - Refreshing any public or private route works without 404 or unwanted redirect to `/login`.
  - Auth, RBAC (all 3 roles + pending seller restriction), payments, AI assistant, search/pagination, and aggregation charts all work end-to-end in production.
