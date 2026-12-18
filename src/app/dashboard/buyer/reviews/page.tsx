"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Edit3, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  ReviewComposer,
  ReviewComposerModal,
} from "@/components/marketplace/ReviewComposer";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageLoader,
} from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Order, OrderItem, Review } from "@/types";

interface EligiblePurchaseItem {
  productId: string;
  title: string;
  fileType: string;
  purchasedAt: string;
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [eligibleItems, setEligibleItems] = useState<EligiblePurchaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [writeTarget, setWriteTarget] = useState<EligiblePurchaseItem | null>(null);

  const fetchReviewState = useCallback(async () => {
    const [reviewsRes, ordersRes] = await Promise.all([
      apiFetch<{ success: boolean; data: Review[] }>("/api/reviews/my", {
        requireAuth: true,
      }),
      apiFetch<{ success: boolean; data: Order[] }>("/api/orders/my-purchases", {
        requireAuth: true,
      }),
    ]);

    const seenProductIds = new Set<string>();
    const pendingReviews: EligiblePurchaseItem[] = [];
    for (const order of ordersRes.data) {
      if (order.paymentStatus !== "paid") continue;
      for (const item of order.items as OrderItem[]) {
        if (item.canReview && !seenProductIds.has(item.productId)) {
          seenProductIds.add(item.productId);
          pendingReviews.push({
            productId: item.productId,
            title: item.title,
            fileType: item.fileType,
            purchasedAt: order.createdAt,
          });
        }
      }
    }

    return {
      reviews: reviewsRes.data,
      eligibleItems: pendingReviews,
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchReviewState()
      .then((state) => {
        if (!active) return;
        setReviews(state.reviews);
        setEligibleItems(state.eligibleItems);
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
  }, [fetchReviewState]);

  const reloadReviewState = async () => {
    try {
      const state = await fetchReviewState();
      setReviews(state.reviews);
      setEligibleItems(state.eligibleItems);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to refresh reviews.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/reviews/${id}`, {
        method: "DELETE",
        requireAuth: true,
      });
      toast.success("Review deleted.");
      await reloadReviewState();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete review.");
    }
  };

  return (
    <DashboardShell
      role="buyer"
      title="My Reviews"
      subtitle="Submit verified reviews for paid purchases and manage reviews you have published."
    >
      {loading ? (
        <PageLoader label="Loading your reviews..." />
      ) : (
        <div className="space-y-6">
          {eligibleItems.length > 0 && (
            <Card className="border-indigo-200/80 bg-indigo-50/40 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-950">
                    Eligible Purchases Awaiting Your Review ({eligibleItems.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    You have completed payment for these assets and can submit one verified review per product.
                  </p>
                </div>
                <Link
                  href="/dashboard/buyer/purchases"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  View My Purchases
                </Link>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {eligibleItems.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3.5"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.productId}#reviews`}
                        className="block truncate text-sm font-bold text-slate-950 hover:text-indigo-600"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.fileType} • Purchased {formatDate(item.purchasedAt)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setWriteTarget(item)}
                    >
                      <Star className="h-3.5 w-3.5" />
                      Write Review
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {reviews.length === 0 ? (
            <EmptyState
              icon={<Star className="h-6 w-6" />}
              title="No reviews submitted yet"
              description={
                eligibleItems.length > 0
                  ? "Use any Write Review button above (or in My Purchases) to publish your first verified review."
                  : "Reviews are unlocked once you complete a verified Stripe purchase (for a product you do not sell). Click Write Review beside any paid order in My Purchases or on the product details page."
              }
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/dashboard/buyer/purchases">
                    <Button variant="primary">View My Purchases</Button>
                  </Link>
                  <Link href="/products">
                    <Button variant="outline">Explore Products</Button>
                  </Link>
                </div>
              }
            />
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <Card key={review._id} className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/products/${review.productId}#reviews`}
                        className="text-base font-bold text-slate-950 hover:text-indigo-600"
                      >
                        {review.productTitle}
                      </Link>
                      <p className="text-xs text-slate-500">
                        Submitted on {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {review.isRemoved ? (
                        <Badge variant="rose">Removed by Moderation</Badge>
                      ) : (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingId(review._id)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => void handleDelete(review._id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {editingId === review._id ? (
                    <ReviewComposer
                      key={review._id}
                      productId={review.productId}
                      existingReview={{
                        _id: review._id,
                        rating: review.rating,
                        comment: review.comment,
                        isRemoved: review.isRemoved,
                        moderationReason: review.moderationReason,
                      }}
                      onSuccess={async () => {
                        setEditingId(null);
                        await reloadReviewState();
                      }}
                      onCancel={() => setEditingId(null)}
                      submitLabel="Save"
                      className="mt-4"
                    />
                  ) : (
                    <div className="mt-3">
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
                      <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
                      {review.isRemoved && review.moderationReason && (
                        <p className="mt-2 text-xs font-medium text-rose-700">
                          Moderation reason: {review.moderationReason}
                        </p>
                      )}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {writeTarget && (
        <ReviewComposerModal
          productId={writeTarget.productId}
          productTitle={writeTarget.title}
          onClose={() => setWriteTarget(null)}
          onSuccess={reloadReviewState}
        />
      )}
    </DashboardShell>
  );
}
