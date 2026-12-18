"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ExternalLink, Star, X } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Textarea } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import type { BuyerReviewSummary } from "@/types";

interface ReviewComposerProps {
  productId: string;
  productTitle?: string;
  existingReview?: BuyerReviewSummary | null;
  onSuccess: () => Promise<void> | void;
  onCancel?: () => void;
  submitLabel?: string;
  className?: string;
}

export function ReviewComposer({
  productId,
  productTitle,
  existingReview,
  onSuccess,
  onCancel,
  submitLabel,
  className = "",
}: ReviewComposerProps) {
  const isEditing = Boolean(existingReview?._id);
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(existingReview?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      toast.error("Review comment must be at least 5 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && existingReview) {
        await apiFetch(`/api/reviews/${existingReview._id}`, {
          method: "PATCH",
          requireAuth: true,
          body: JSON.stringify({ rating, comment: trimmed }),
        });
        toast.success("Your review has been updated.");
      } else {
        await apiFetch("/api/reviews", {
          method: "POST",
          requireAuth: true,
          body: JSON.stringify({ productId, rating, comment: trimmed }),
        });
        toast.success("Thank you! Your review has been published.");
        setComment("");
      }
      await onSuccess();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to save review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-950">
          {isEditing ? "Edit Your Review" : "Write Your Review"}
          {productTitle ? ` — ${productTitle}` : ""}
        </h3>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-700">Rating:</span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="p-0.5"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`h-5 w-5 transition ${
                  star <= rating
                    ? "fill-amber-500 text-amber-500"
                    : "text-stone-300 hover:text-amber-400"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <Textarea
        className="mt-3 bg-white"
        placeholder="Share your honest experience with this digital asset (minimum 5 characters)..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        minLength={5}
        maxLength={1000}
        required
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="submit" loading={submitting} size="sm">
          {submitLabel || (isEditing ? "Save Changes" : "Submit Review")}
        </Button>
        {onCancel && (
          <Button type="button" size="sm" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

interface ReviewComposerModalProps {
  productId: string;
  productTitle: string;
  existingReview?: BuyerReviewSummary | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}

export function ReviewComposerModal({
  productId,
  productTitle,
  existingReview,
  onClose,
  onSuccess,
}: ReviewComposerModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-slate-950">
              {existingReview ? "Edit Verified Review" : "Write Verified Review"}
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">{productTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-stone-100"
            aria-label="Close review modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <ReviewComposer
            key={`${productId}-${existingReview?._id ?? "new"}`}
            productId={productId}
            existingReview={existingReview}
            onSuccess={async () => {
              await onSuccess();
              onClose();
            }}
            onCancel={onClose}
          />
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-slate-500">
          <span>Verified purchase required (1 review per product).</span>
          <Link
            href={`/products/${productId}#reviews`}
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
          >
            Product Reviews Page
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
