# Bechedaw.com — Community Marketplace (Frontend)

**Bechedaw.com** is a full-stack, role-based community marketplace built for buying and selling verified pre-owned goods across Bangladesh. This repository contains the **Next.js 16 (App Router)** frontend client.

- **Live URL**: [https://bechedaw-client-bice.vercel.app](https://bechedaw-client-bice.vercel.app)
- **Live API URL**: [https://bechedaw-server-tau.vercel.app](https://bechedaw-server-tau.vercel.app)
- **Backend Repository**: [bechedaw-server](https://github.com/ShahariarPranto11/bechedaw-server-)

---

## Purpose

Bechedaw.com connects everyday buyers and verified local sellers through a moderated, transparent marketplace featuring server-verified online payments, role-based dashboards, MongoDB aggregation analytics, and a live-catalog **Gemini AI Shopping Assistant**.

---

## Key Features

### Public Storefront & Discovery
- **Home Page**: Interactive Hero showcase wired to live featured listings and the AI Assistant, Popular Categories, 6-card responsive Featured Listings grid, How It Works, Why Choose Bechedaw, Customer Testimonials, and Sell CTA.
- **Advanced Browse & Filtering (`/listings`)**: Server-side MongoDB search by title/description, category/condition/location/price-range filters, sorting (`newest`, `price_asc`, `price_desc`, `popular`), and multi-page pagination.
- **Listing Details (`/listings/[id]`)**: Multi-image gallery, condition & location specs, seller trust score & reviews, Wishlist save toggle, and Buy Now checkout flow.
- **Categories (`/categories`, `/categories/[id]`)**, **About (`/about`)**, **Contact (`/contact`)**, **Become a Seller (`/become-seller`)**, **Unauthorized (`/unauthorized`)**, and custom **404**.

### Authentication & Role-Based Access Control (Better Auth + JWT)
- Email/password authentication (enforcing ≥ 6 chars, ≥ 1 uppercase, ≥ 1 lowercase) and Google OAuth.
- Three distinct roles: **`user` (Buyer)**, **`seller`** (with `pending` / `approved` / `rejected` verification gate), and **`admin`**.
- Session persistence across page reloads; pending sellers can use buyer features while being blocked from seller-only studio/APIs.

### Secure Checkout & Order Lifecycle
- Checkout confirmation (`/checkout/[listingId]`) → Stripe Checkout (BDT) → Server-side verification (`/checkout/success`) → Server-authoritative pricing & duplicate-payment protection.
- Full order lifecycle: `pending` → `confirmed` (paid) → `shipped` → `delivered` → one verified review per delivered order.

### Role-Based Dashboards & MongoDB Aggregation Analytics
- **Buyer Dashboard (`/dashboard/user`)**: Spending & order status charts, My Orders & Order Details (Mark Delivered, Leave Review, Receipt), My Reviews, Wishlist, Become a Seller upgrade, Profile Settings.
- **Seller Studio (`/dashboard/seller`)**: Revenue & category/inventory charts, My Listings (Create, Edit, Delete with confirmation; `sold` edit protection), My Sales (Mark Shipped / Delivered), My Purchases, Business Profile.
- **Admin Console (`/dashboard/admin`)**: Platform-wide aggregation charts, Manage Users (search, ban/unban, promote to seller), Manage Sellers & Upgrade Applications, Moderate Listings (approve/reject/feature/remove), Manage Categories (CRUD with attached-listing delete protection), Manage Orders (including refunds), Transactions Ledger, and Review Moderation.

### Bechedaw AI Shopping Assistant (Gemini)
- Floating bottom-right customer-support robot launcher accessible across the storefront.
- Grounded strictly in live MongoDB approved listings via the backend `/api/ai/assistant` endpoint (never exposes AI keys on the client and never invents listings or prices).

---

## Test Credentials (All 3 Roles)

> Create or update these accounts in your MongoDB database (or via `/register`, then promote admin/seller in MongoDB Atlas `bechedaw.users`):

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Admin** | `admin@bechedaw.com` | `Admin@123` | Full access to `/dashboard/admin` |
| **Approved Seller** | `seller.nafis@bechedaw.com` | `Seller@123` | Approved seller access to `/dashboard/seller` |
| **Buyer (`user`)** | `buyer.arif@bechedaw.com` | `Buyer@123` | Standard buyer access to `/dashboard/user` |

*(Update the emails/passwords above to match your production seeded accounts before final submission.)*

---

## Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build & Lint

```bash
npm run lint
npm run build
npm start
```

---

## NPM Packages Used

### Runtime Dependencies
- `next` (`16.5.3`), `react` (`19.3.1`), `react-dom` (`19.3.1`)
- `better-auth` — Authentication & JWT session client
- `@base-ui/react`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css` — Accessible UI primitives & styling
- `lucide-react` — Icons
- `motion` — Smooth UI & scroll animations
- `recharts` — Dashboard analytics charts
- `embla-carousel-react` — Image carousel
- `date-fns`, `react-day-picker` — Date formatting & selection

### Dev Dependencies
- `typescript`, `tailwindcss`, `@tailwindcss/turbopack`, `babel-plugin-react-compiler`, `eslint`, `eslint-config-next`, `@types/node`, `@types/react`, `@types/react-dom`
