# PixelMart — Digital Product Marketplace (Client)

**PixelMart** is a multi-vendor digital product marketplace where independent creators can publish and sell website templates, UI kits, source code packages, graphics, e-books, and presentation templates, while customers can discover, purchase via Stripe, and securely download digital assets.

- **Live Site URL:** `<your-vercel-or-live-client-url>`
- **Backend API URL:** `<your-deployed-server-url>`

---

## Key Features

- **Public Marketplace:** Dynamic Home page (Hero search, digital asset category previews, AI Product Discovery Assistant, 6 Featured products, Trending products, Featured Creators, Why Choose PixelMart, How It Works, Customer Reviews, Become a Seller CTA), Explore Products with URL-synced search, category/price/rating/file-type filters, sorting, and pagination, Product Details with gallery previews and verified reviews, Creator public profiles, About, Contact, Privacy Policy, and Terms pages.
- **Authentication & RBAC (Better Auth):** Email/password registration (with password strength validation and optional profile photo URL) and login, optional Google social login, persistent sessions across reloads, and role-aware routing across **Buyer**, **Seller**, and **Admin** dashboards.
- **Buyer Dashboard (`/dashboard/buyer`):** Overview metrics, purchase history, order & transaction details, secure digital downloads, review management (create/edit/delete 1 review per purchased asset), and profile management.
- **Seller Dashboard (`/dashboard/seller`):** Overview with Recharts analytics and best-selling products, Add Product with private file upload, My Products with Admin rejection feedback and edit/resubmit/archive/delete, Sales ledger, Earnings summary (10% platform commission / 90% seller net share), read-only Product Reviews, and Storefront Profile.
- **Admin Dashboard (`/dashboard/admin`):** Platform-wide aggregation charts, User Management (change role, block/unblock users while protecting the last active Admin), Seller Applications approval/rejection, Product Moderation (approve/reject with reason/archive/delete), Order audit, Payment validation audit, and Review Moderation.
- **AI Discovery Assistant:** Sends user queries to the Express backend AI recommendation endpoint and displays real approved marketplace product cards.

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
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### Deployment Architecture Note (Cookies & CORS)
- Better Auth relies on HTTP-only session cookies to mint short-lived client JWTs via `/api/auth/token`.
- Deploying the Next.js client and Express server on **unrelated root domains** (e.g., `*.vercel.app` + `*.onrender.com`) subjects cookies to third-party cookie restrictions in browsers like Safari/Brave.
- For best production reliability, deploy client and server under a shared root domain (`app.yourdomain.com` + `api.yourdomain.com`) or behind a same-origin reverse proxy while keeping Stripe webhooks pointed directly at the Express backend (`/api/orders/webhook`).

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
