"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Edit3, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageLoader,
  Textarea,
} from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types";

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [saving, setSaving] = useState(false);

  const loadReviews = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Review[] }>("/api/reviews/my", {
        requireAuth: true,
      });
      setReviews(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadReviews);
  }, [loadReviews]);

  const startEdit = (review: Review) => {
    setEditingId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const handleSave = async (id: string) => {
    setSaving(true);
    try {
      await apiFetch(`/api/reviews/${id}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ rating: editRating, comment: editComment }),
      });
      toast.success("Review updated.");
      setEditingId(null);
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update review.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/reviews/${id}`, {
        method: "DELETE",
        requireAuth: true,
      });
      toast.success("Review deleted.");
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete review.");
    }
  };

  return (
    <DashboardShell
      role="buyer"
      title="My Reviews"
      subtitle="Manage reviews you submitted for verified purchases."
    >
      {loading ? (
        <PageLoader label="Loading your reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<Star className="h-6 w-6" />}
          title="No reviews submitted yet"
          description="After purchasing a digital product, you can leave a verified review from its product details page."
          action={
            <Link href="/dashboard/buyer/purchases">
              <Button variant="primary">View My Purchases</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review._id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/products/${review.productId}`}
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
                        onClick={() => startEdit(review)}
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
                <div className="mt-4 space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setEditRating(star)}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= editRating
                              ? "fill-amber-500 text-amber-500"
                              : "text-stone-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <Textarea
                    value={editComment}
                    onChange={(e) => setEditComment(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      loading={saving}
                      onClick={() => void handleSave(review._id)}
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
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
    </DashboardShell>
  );
}
