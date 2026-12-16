"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Download,
  Layers,
  LayoutTemplate,
  Lock,
  Palette,
  Presentation,
  Shapes,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Zap,
} from "lucide-react";
import { AiAssistantPanel } from "@/components/marketplace/AiAssistantPanel";
import { HeroSearchBar } from "@/components/marketplace/HeroSearchBar";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import type { FeaturedCreator, Product, Review } from "@/types";

const ASSET_PREVIEWS = [
  {
    title: "Website Templates",
    subtitle: "Next.js, SaaS & Agency",
    icon: LayoutTemplate,
    accent: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
  },
  {
    title: "UI Design Kits",
    subtitle: "Figma & Tailwind Systems",
    icon: Palette,
    accent: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  },
  {
    title: "Source Code",
    subtitle: "Full-Stack Boilerplates",
    icon: Code2,
    accent: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  },
  {
    title: "Graphics & Vectors",
    subtitle: "3D Icons & Illustrations",
    icon: Shapes,
    accent: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  },
  {
    title: "E-Books & Playbooks",
    subtitle: "Technical PDF Guides",
    icon: BookOpen,
    accent: "bg-rose-500/15 text-rose-300 border-rose-400/30",
  },
  {
    title: "Pitch Decks",
    subtitle: "Investor Slides & Keynote",
    icon: Presentation,
    accent: "bg-violet-500/15 text-violet-300 border-violet-400/30",
  },
];

const WHY_ITEMS = [
  {
    title: "Verified Stripe Checkout",
    description:
      "Every payment is verified server-side via Stripe before unlocking protected digital downloads.",
    icon: ShieldCheck,
  },
  {
    title: "Instant Private Downloads",
    description:
      "Digital packages are stored privately and streamed directly to verified buyers on purchase.",
    icon: Lock,
  },
  {
    title: "Creator-Friendly 90% Share",
    description:
      "Creators keep 90% of every verified sale with real-time analytics and transparent reporting.",
    icon: TrendingUp,
  },
  {
    title: "Curated Quality Assurance",
    description:
      "Every submitted asset undergoes Admin review so buyers discover reliable, well-documented files.",
    icon: Zap,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Discover & Preview",
    description:
      "Search by keyword, file format, rating, or ask our AI assistant to match assets to your stack.",
  },
  {
    step: "02",
    title: "Secure Checkout",
    description:
      "Complete payment through Stripe Checkout with automatic server-side verification and receipts.",
  },
  {
    step: "03",
    title: "Download & Review",
    description:
      "Access your private downloads anytime from your Buyer Dashboard and share verified feedback.",
  },
];

export function HomeClient() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [featuredCreators, setFeaturedCreators] = useState<FeaturedCreator[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [featuredRes, trendingRes, creatorsRes, reviewsRes] = await Promise.allSettled([
          apiFetch<{ success: boolean; data: Product[] }>("/api/products/featured"),
          apiFetch<{ success: boolean; data: Product[] }>("/api/products/trending"),
          apiFetch<{ success: boolean; data: FeaturedCreator[] }>(
            "/api/users/creators/featured"
          ),
          apiFetch<{ success: boolean; data: Review[] }>("/api/reviews/public"),
        ]);

        if (!active) return;

        if (featuredRes.status === "fulfilled") setFeaturedProducts(featuredRes.value.data);
        if (trendingRes.status === "fulfilled") setTrendingProducts(trendingRes.value.data);
        if (creatorsRes.status === "fulfilled") setFeaturedCreators(creatorsRes.value.data);
        if (reviewsRes.status === "fulfilled") setReviews(reviewsRes.value.data);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.28),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.14),transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-22 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <Badge variant="indigo" className="border-indigo-400/30 bg-indigo-500/20 text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Curated Digital Product Marketplace
            </Badge>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Ship faster with craft-grade{" "}
              <span className="text-indigo-400">digital assets.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover verified website templates, UI kits, production source code, vector
              illustrations, and technical guides created by independent developers and designers.
            </p>

            <div className="mt-8 max-w-2xl">
              <HeroSearchBar />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link href="/products">
                <Button variant="primary" size="lg">
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/become-seller">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white"
                >
                  Start Selling (90% Share)
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Visual preview of digital asset types */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-2"
          >
            {ASSET_PREVIEWS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={`/products?search=${encodeURIComponent(item.title.split(" ")[0])}`}
                  className="group rounded-2xl border border-slate-800 bg-slate-900/80 p-4 transition hover:border-indigo-500/60 hover:bg-slate-900"
                >
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-sm font-bold text-white group-hover:text-indigo-300">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">{item.subtitle}</p>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* AI Discovery Assistant */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <AiAssistantPanel />
      </motion.section>

      {/* Featured Products (6 items from MongoDB limit) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="indigo">Featured Releases</Badge>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
              Featured Digital Products
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Hand-picked approved assets ready for instant download after purchase.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <Card className="p-10 text-center">
            <Layers className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              No approved products published yet
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Sellers can submit digital assets from the Seller Dashboard for Admin approval.
            </p>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </motion.section>

      {/* Trending Products */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="emerald">Best Selling</Badge>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
              Trending on PixelMart
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Top-performing digital resources ranked by verified marketplace sales.
            </p>
          </div>
          <Link
            href="/products?sort=best_selling"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Browse best sellers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
        ) : trendingProducts.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-600">
            Trending products will appear automatically as approved assets gain sales.
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trendingProducts.slice(0, 3).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </motion.section>

      {/* Featured Creators */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8">
          <Badge variant="indigo">Independent Studios</Badge>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Featured Creators
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Meet verified creators building templates, UI systems, and code libraries.
          </p>
        </div>

        {featuredCreators.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-600">
            Featured creators appear once sellers publish approved digital products.
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCreators.map((creator) => (
              <Link
                key={creator._id}
                href={`/creators/${creator._id}`}
                className="group rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  {creator.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={creator.image}
                      alt={creator.storeName || creator.name}
                      className="h-14 w-14 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                      <UserCheck className="h-6 w-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-950 group-hover:text-indigo-600">
                      {creator.storeName || creator.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {creator.publishedCount} published{" "}
                      {creator.publishedCount === 1 ? "asset" : "assets"}
                    </p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-sm text-slate-600">
                  {creator.storeDescription ||
                    creator.bio ||
                    "Crafting production-ready digital assets for modern teams."}
                </p>
              </Link>
            ))}
          </div>
        )}
      </motion.section>

      {/* Why Choose PixelMart */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8 text-center">
          <Badge variant="indigo">Platform Guarantees</Badge>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Why Choose PixelMart
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Built for reliable purchasing, protected digital distribution, and transparent creator economics.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </motion.section>

      {/* Extra Section 1: How It Works */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl border border-stone-200 bg-white p-8 sm:p-12">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="neutral">Simple Workflow</Badge>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
                How PixelMart Works
              </h2>
            </div>
            <Link href="/products">
              <Button variant="outline">Start Exploring</Button>
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="rounded-2xl bg-stone-50 p-6">
                <span className="text-xs font-extrabold tracking-widest text-indigo-600">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Customer Reviews Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-8">
          <Badge variant="amber">Verified Buyers</Badge>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Genuine feedback submitted by buyers after verified digital asset purchases.
          </p>
        </div>

        {reviews.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-600">
            Verified customer reviews will appear here once buyers review purchased assets.
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.slice(0, 4).map((review) => (
              <Card key={review._id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < review.rating ? "fill-amber-500" : "text-stone-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-slate-700">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-4 border-t border-stone-100 pt-3">
                  <p className="text-sm font-bold text-slate-950">{review.buyerName}</p>
                  <Link
                    href={`/products/${review.productId}`}
                    className="mt-0.5 block truncate text-xs font-medium text-indigo-600 hover:underline"
                  >
                    {review.productTitle}
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </motion.section>

      {/* Extra Section 2: Become a Seller CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-indigo-600 px-8 py-12 text-white shadow-lg sm:px-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Download className="h-3.5 w-3.5" />
              Creator Program
            </div>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
              Monetize your templates, UI kits, and code packages
            </h2>
            <p className="mt-2 text-sm text-indigo-100 sm:text-base">
              Apply to become a verified PixelMart Seller, publish your digital products, and
              keep 90% net earnings on every verified sale.
            </p>
          </div>
          <Link href="/become-seller">
            <Button
              variant="secondary"
              size="lg"
              className="bg-white text-indigo-700 hover:bg-indigo-50"
            >
              Become a Seller
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
