"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageLoader,
} from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/types";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<Review | null>(null);
  const [reason, setReason] = useState("");

  const loadReviews = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Review[] }>(
        "/api/admin/reviews",
        { requireAuth: true }
      );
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

  const handleModerate = async () => {
    if (!target) return;
    if (reason.trim().length < 5) {
      toast.error("Moderation reason is required (at least 5 characters).");
      return;
    }
    try {
      await apiFetch(`/api/admin/reviews/${target._id}/remove`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ moderationReason: reason.trim() }),
      });
      toast.success("Review removed and product rating updated.");
      setTarget(null);
      setReason("");
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Moderation failed.");
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="Review Management"
      subtitle="Moderate customer reviews that violate marketplace guidelines."
    >
      {loading ? (
        <PageLoader label="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="No customer reviews yet"
          description="Submitted product reviews will appear here for moderation."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <Card key={rev._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-950">{rev.productTitle}</span>
                    {rev.isRemoved && <Badge variant="rose">Removed</Badge>}
                  </div>
                  <p className="text-xs text-slate-500">
                    By {rev.buyerName} • {formatDate(rev.createdAt)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < rev.rating ? "fill-amber-500" : "text-stone-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>
                  {rev.isRemoved && rev.moderationReason && (
                    <p className="mt-1 text-xs font-medium text-rose-700">
                      Moderation reason: {rev.moderationReason}
                    </p>
                  )}
                </div>

                {!rev.isRemoved && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setTarget(rev);
                      setReason("");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove Review
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {target && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-md space-y-4 p-6">
            <h2 className="text-lg font-bold text-slate-950">Remove Review</h2>
            <p className="text-xs text-slate-600">
              Provide a required moderation reason for removing this review on{" "}
              <span className="font-semibold">{target.productTitle}</span>.
            </p>
            <Input
              placeholder="e.g. Contains spam links or abusive language."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleModerate()}>
                Confirm Removal
              </Button>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
