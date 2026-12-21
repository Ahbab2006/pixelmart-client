# PixelMart — Digital Product Marketplace (Client)

**PixelMart** is a multi-vendor digital product marketplace where independent creators can publish and sell website templates, UI kits, source code packages, graphics, e-books, and presentation templates, while customers can discover, purchase via Stripe, and securely download digital assets.

- **Live Site URL:** `https://pixelmart-client-nu.vercel.app`
- **Backend API URL:** `https://pixelmart-server-cpkq.vercel.app`

---

## Key Features

- **Public Marketplace:** Dynamic Home page (Hero search, digital asset category previews, AI Product Discovery Assistant, 6 Featured products, Trending products, Featured Creators, Why Choose PixelMart, How It Works, Customer Reviews, Become a Seller CTA), Explore Products with URL-synced search, category/price/rating/file-type filters, sorting, and pagination, Product Details with gallery previews and verified reviews, Creator public profiles, About, Contact, Privacy Policy, and Terms pages.
- **Authentication & RBAC (Better Auth):** Email/password registration (with password strength validation and optional profile photo URL) and login, optional Google social login via same-origin OAuth callback (`https://pixelmart-client-nu.vercel.app/api/auth/callback/google`, with Google OAuth credentials configured strictly on the backend), persistent sessions across reloads, and role-aware routing across **Buyer**, **Seller**, and **Admin** dashboards.
- **Buyer Dashboard (`/dashboard/buyer`):** Overview metrics, purchase history, order & transaction details, secure digital downloads, review management (create/edit/delete 1 review per purchased asset), and profile management.
- **Seller Dashboard (`/dashboard/seller`):** Overview with Recharts analytics and best-selling products, Add Product with private file upload, My Products with Admin rejection feedback and edit/resubmit/archive/delete, Sales ledger, Earnings summary (10% platform commission / 90% seller net share), read-only Product Reviews, and Storefront Profile.
- **Admin Dashboard (`/dashboard/admin`):** Platform-wide aggregation charts, User Management (change role, block/unblock users while protecting the last active Admin), Seller Applications approval/rejection, Product Moderation (approve/reject with reason/archive/delete), paginated Order audit (`/dashboard/admin/orders`, complementing Explore Products `/products` as two distinct paginated pages), Payment validation audit, and Review Moderation.
- **AI Product Discovery & Role-Based AI Assistant:** Supports guest natural-language product recommendations backed by approved marketplace listings, plus an authenticated conversational Role-Based AI Assistant tailored for Buyer, Seller, and Admin workflows.

---

## Technology Stack & Packages

- **Framework:** Next.js 16 (App Router, Turbopack, React 19, TypeScript)
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/turbopack`), `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`
- **Animations & Feedback:** `motion` (Framer Motion), `sonner`
- **Charts:** `recharts`
- **Authentication Client:** `better-auth` (`better-auth/react`, `better-auth/client/plugins`)
- **Payments SDK:** `@stripe/stripe-js`

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
# Required in production (Next.js same-origin /api/:path* rewrite target)
BACKEND_URL=http://localhost:5000

# Optional public app origin fallback (used when window.location.origin is unavailable)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Note: `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` may still appear in `.env.example` for template compatibility, but it is unused because Stripe Checkout redirects directly to the server-generated Checkout URL.

### Deployment Architecture Note (Same-Origin Proxy, Cookies, OAuth & Uploads)
- Browser API requests and Better Auth calls use same-origin `/api/*` paths, which Next.js `rewrites()` proxies server-side to `BACKEND_URL` (`/api/:path*` -> `${BACKEND_URL}/api/:path*`).
- Better Auth relies on HTTP-only session cookies to mint short-lived client JWTs via `/api/auth/token`. Serving `/api/*` through the Next.js same-origin rewrite keeps session cookies and Google OAuth callbacks (`https://pixelmart-client-nu.vercel.app/api/auth/callback/google`) first-party on the frontend domain, while Stripe webhooks point directly at `https://pixelmart-server-cpkq.vercel.app/api/orders/webhook`.
- On Vercel, `BACKEND_URL` **must** be set to the deployed Express backend URL (`https://pixelmart-server-cpkq.vercel.app`) during the Vercel production build and redeploy so Next.js generates the production `/api/:path*` rewrite rules (production intentionally disables the `localhost` fallback).
- Seller digital asset uploads are capped at **4 MB** (`MAX_UPLOAD_MB=4`) to remain beneath Vercel's 4.5 MB request payload limit.

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create an optimized production build
- `npm start` — Run the production Next.js server
- `npm run lint` — Run ESLint checks
- `npx tsc --noEmit` — Run TypeScript type checking
- `node --test tests/*.mjs` — Run client unit tests (proxy URLs, rewrites, upload & pagination helpers)
