"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  PackageSearch,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { AiAssistantPanel } from "@/components/marketplace/AiAssistantPanel";
import { HeroSearchBar } from "@/components/marketplace/HeroSearchBar";
import { ProductCard } from "@/components/marketplace/ProductCard";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
} from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";
import type { Category, PaginationMeta, Product } from "@/types";

interface ProductsResponse {
  success: boolean;
  data: Product[];
  pagination: PaginationMeta;
  meta: { fileTypes: string[] };
}

function ExploreProductsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const fileType = searchParams.get("fileType") || "ALL";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const rating = searchParams.get("rating") || "";
  const sort = searchParams.get("sort") || "recent";
  const page = Number(searchParams.get("page") || "1") || 1;
  const aiOpen = searchParams.get("ai") === "open";

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [fileTypes, setFileTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiToggle, setAiToggle] = useState<boolean | null>(null);
  const showAi = aiToggle ?? aiOpen;

  const [minPriceDraft, setMinPriceDraft] = useState(minPrice);
  const [maxPriceDraft, setMaxPriceDraft] = useState(maxPrice);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === "all" || value === "ALL") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      if (!("page" in updates)) {
        next.delete("page");
      }
      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    void apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        if (search) query.set("search", search);
        if (category && category !== "all") query.set("category", category);
        if (fileType && fileType !== "ALL") query.set("fileType", fileType);
        if (minPrice) query.set("minPrice", minPrice);
        if (maxPrice) query.set("maxPrice", maxPrice);
        if (rating) query.set("rating", rating);
        if (sort) query.set("sort", sort);
        query.set("page", String(page));
        query.set("limit", "9");

        const res = await apiFetch<ProductsResponse>(`/api/products?${query.toString()}`);
        if (!active) return;
        setProducts(res.data);
        setPagination(res.pagination);
        setFileTypes(res.meta?.fileTypes ?? []);
      } catch {
        if (active) {
          setProducts([]);
          setPagination(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProducts();
    return () => {
      active = false;
    };
  }, [search, category, fileType, minPrice, maxPrice, rating, sort, page]);

  const resetAllFilters = () => {
    setMinPriceDraft("");
    setMaxPriceDraft("");
    router.push(pathname);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-8 md:flex-row md:items-end">
        <div>
          <Badge variant="indigo">Marketplace Catalog</Badge>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Explore Digital Products
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Browse verified templates, UI kits, code packages, and creative downloads.
          </p>
        </div>

        <Button
          variant={showAi ? "primary" : "outline"}
          onClick={() => setAiToggle(!showAi)}
        >
          <Sparkles className="h-4 w-4" />
          {showAi ? "Hide AI Assistant" : "Ask AI Assistant"}
        </Button>
      </div>

      {showAi && (
        <div className="mt-8">
          <AiAssistantPanel />
        </div>
      )}

      <div className="mt-8">
        <HeroSearchBar
          key={search}
          initialQuery={search}
          onSearch={(q) => updateParams({ search: q || null })}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3">
          <Card className="sticky top-24 space-y-5 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                <Filter className="h-4 w-4 text-indigo-600" />
                Filters
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Category
              </label>
              <Select
                value={category}
                onChange={(e) => updateParams({ category: e.target.value })}
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                File Type
              </label>
              <Select
                value={fileType}
                onChange={(e) => updateParams({ fileType: e.target.value })}
              >
                <option value="ALL">All Formats</option>
                {Array.from(new Set(["ZIP", "PDF", "FIG", "PSD", "SVG", ...fileTypes])).map(
                  (ft) => (
                    <option key={ft} value={ft}>
                      {ft}
                    </option>
                  )
                )}
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Price Range (USD)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={0}
                  placeholder="Min $"
                  value={minPriceDraft}
                  onChange={(e) => setMinPriceDraft(e.target.value)}
                />
                <Input
                  type="number"
                  min={0}
                  placeholder="Max $"
                  value={maxPriceDraft}
                  onChange={(e) => setMaxPriceDraft(e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2 w-full"
                onClick={() =>
                  updateParams({
                    minPrice: minPriceDraft || null,
                    maxPrice: maxPriceDraft || null,
                  })
                }
              >
                Apply Price Range
              </Button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Minimum Rating
              </label>
              <Select
                value={rating}
                onChange={(e) => updateParams({ rating: e.target.value || null })}
              >
                <option value="">Any Rating</option>
                <option value="4">4.0+ Stars</option>
                <option value="3">3.0+ Stars</option>
                <option value="2">2.0+ Stars</option>
              </Select>
            </div>
          </Card>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-600">
              {pagination ? (
                <>
                  Showing{" "}
                  <span className="font-semibold text-slate-950">{products.length}</span> of{" "}
                  <span className="font-semibold text-slate-950">
                    {pagination.totalCount}
                  </span>{" "}
                  approved products
                </>
              ) : (
                "Loading catalog..."
              )}
            </p>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sort:
              </span>
              <Select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="h-9 w-48"
              >
                <option value="recent">Recently Added</option>
                <option value="best_selling">Best Selling / Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 animate-pulse rounded-2xl bg-stone-200" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-6 w-6" />}
              title="No matching products found"
              description="Try adjusting your search keywords, price range, category, or file format filters."
              action={
                <Button variant="primary" onClick={resetAllFilters}>
                  Clear All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white px-4 py-3">
                  <p className="text-xs text-slate-600">
                    Page <span className="font-semibold">{pagination.currentPage}</span> of{" "}
                    <span className="font-semibold">{pagination.totalPages}</span> (
                    {pagination.pageSize} per page)
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!pagination.hasPrevPage}
                      onClick={() =>
                        updateParams({ page: String(pagination.currentPage - 1) })
                      }
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      return (
                        <Button
                          key={p}
                          variant={p === pagination.currentPage ? "primary" : "outline"}
                          size="sm"
                          onClick={() => updateParams({ page: String(p) })}
                        >
                          {p}
                        </Button>
                      );
                    })}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!pagination.hasNextPage}
                      onClick={() =>
                        updateParams({ page: String(pagination.currentPage + 1) })
                      }
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExploreProductsPage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
            Loading marketplace catalog...
          </div>
        }
      >
        <ExploreProductsContent />
      </Suspense>
    </PublicShell>
  );
}
