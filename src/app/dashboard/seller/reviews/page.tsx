"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, EmptyState, PageLoader, Select } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Product, Review } from "@/types";

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productFilter, setProductFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Product[] }>("/api/seller/products", {
      requireAuth: true,
    })
      .then((res) => setProducts(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (productFilter !== "all") params.set("productId", productFilter);
    if (ratingFilter !== "all") params.set("rating", ratingFilter);

    void Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return apiFetch<{ success: boolean; data: Review[] }>(
          `/api/reviews/seller?${params.toString()}`,
          { requireAuth: true }
        );
      })
      .then((res) => {
        if (active) setReviews(res.data);
      })
      .catch((err) => {
        if (active) {
          toast.error(err instanceof ApiError ? err.message : "Failed to load reviews.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productFilter, ratingFilter]);

  return (
    <DashboardShell
      role="seller"
      title="Product Reviews"
      subtitle="Customer reviews on your digital products (read-only for creators)."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <Select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="w-64"
        >
          <option value="all">All My Products</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </Select>
        <Select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="w-44"
        >
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </Select>
      </div>

      {loading ? (
        <PageLoader label="Loading customer reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<Star className="h-6 w-6" />}
          title="No matching customer reviews"
          description="Verified buyer feedback on your products will appear here."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review._id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-950">
                    {review.productTitle}
                  </p>
                  <p className="text-xs text-slate-500">
                    Reviewed by {review.buyerName} on {formatDate(review.createdAt)}
                  </p>
                </div>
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
              </div>
              <p className="mt-3 text-sm text-slate-700">{review.comment}</p>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
