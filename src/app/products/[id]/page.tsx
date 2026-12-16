"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Download,
  FileArchive,
  HardDrive,
  ShoppingBag,
  Star,
  Tag,
  UserCheck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/PublicShell";
import {
  Badge,
  Button,
  Card,
  PageLoader,
  Textarea,
} from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Product, Review } from "@/types";

interface ProductDetailsResponse {
  success: boolean;
  data: {
    product: Product;
    seller: {
      _id: string;
      name: string;
      storeName?: string;
      storeDescription?: string;
      image?: string;
      bio?: string;
    } | null;
    reviews: Review[];
    viewerContext: {
      hasPurchased: boolean;
      paidOrderId: string | null;
      hasReviewed: boolean;
      canReview: boolean;
    };
  };
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { addItem, hasItem } = useCart();

  const [details, setDetails] = useState<ProductDetailsResponse["data"] | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const productId = params?.id;

  const loadProduct = useCallback(async () => {
    if (!productId) return;
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ProductDetailsResponse>(`/api/products/${productId}`);
      setDetails(res.data);
      const firstImg =
        res.data.product.thumbnailUrl || res.data.product.previewImages?.[0] || "";
      setActiveImage(firstImg);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load product.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void Promise.resolve().then(loadProduct);
  }, [loadProduct]);

  const handleBuyNow = () => {
    if (!details) return;
    if (!isAuthenticated || !user) {
      toast.info("Please log in to purchase this product.");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${details.product._id}`)}`);
      return;
    }
    if (user.role !== "buyer") {
      toast.error("Only Buyer accounts can purchase products.");
      return;
    }
    if (!hasItem(details.product._id)) {
      addItem(details.product);
    }
    router.push("/checkout");
  };

  const handleAddToCart = () => {
    if (!details) return;
    if (!isAuthenticated || !user) {
      toast.info("Please log in to add products to your cart.");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${details.product._id}`)}`);
      return;
    }
    if (user.role !== "buyer") {
      toast.error("Only Buyer accounts can add items to cart.");
      return;
    }
    addItem(details.product);
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!details) return;
    setSubmittingReview(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({
          productId: details.product._id,
          rating,
          comment,
        }),
      });
      toast.success("Thank you! Your review has been published.");
      setComment("");
      await loadProduct();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <PublicShell>
        <PageLoader label="Loading digital asset details..." />
      </PublicShell>
    );
  }

  if (error || !details) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-slate-950">Product Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{error || "Product not found."}</p>
          <Link href="/products" className="mt-6 inline-block">
            <Button variant="primary">Back to Explore Products</Button>
          </Link>
        </div>
      </PublicShell>
    );
  }

  const { product, seller, reviews, viewerContext } = details;
  const gallery = Array.from(
    new Set([product.thumbnailUrl, ...(product.previewImages || [])].filter(Boolean))
  );
  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.regularPrice;

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <nav className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-900">
            Home
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-slate-900">
            Explore Products
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-slate-900">{product.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Gallery & Description */}
          <div className="space-y-8 lg:col-span-7">
            <Card className="overflow-hidden p-3">
              <div className="aspect-[16/10] overflow-hidden rounded-xl bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeImage || product.thumbnailUrl}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              </div>
              {gallery.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {gallery.map((imgUrl) => (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`aspect-[16/10] overflow-hidden rounded-lg border-2 transition ${
                        activeImage === imgUrl
                          ? "border-indigo-600"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6 sm:p-8">
              <h2 className="text-xl font-bold text-slate-950">About This Digital Asset</h2>
              <p className="mt-2 text-sm font-medium text-slate-700">
                {product.shortDescription}
              </p>
              <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {product.fullDescription}
              </div>

              {product.tags?.length > 0 && (
                <div className="mt-6 border-t border-stone-100 pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tag className="h-4 w-4 text-slate-400" />
                    {product.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/products?search=${encodeURIComponent(tag)}`}
                        className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Verified Reviews */}
            <Card className="p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-950">
                    Verified Customer Reviews ({reviews.length})
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Only buyers who completed payment can submit a review.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-700">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  {product.averageRating > 0 ? product.averageRating.toFixed(1) : "0.0"}
                </div>
              </div>

              {viewerContext.canReview && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5"
                >
                  <h3 className="text-sm font-bold text-slate-950">Write Your Review</h3>
                  <div className="mt-3 flex items-center gap-2">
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
                          className={`h-5 w-5 ${
                            star <= rating
                              ? "fill-amber-500 text-amber-500"
                              : "text-stone-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <Textarea
                    className="mt-3"
                    placeholder="Share your experience with this digital asset..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                  <Button
                    type="submit"
                    loading={submittingReview}
                    size="sm"
                    className="mt-3"
                  >
                    Submit Review
                  </Button>
                </form>
              )}

              <div className="mt-6 space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No customer reviews yet for this product.
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="rounded-xl border border-stone-200 bg-stone-50/60 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-950">
                            {rev.buyerName}
                          </span>
                          <Badge variant="emerald">Verified Purchase</Badge>
                        </div>
                        <span className="text-xs text-slate-500">
                          {formatDate(rev.createdAt)}
                        </span>
                      </div>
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
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Purchase & Metadata Sidebar */}
          <div className="lg:col-span-5">
            <Card className="sticky top-24 space-y-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="indigo">{product.categoryName}</Badge>
                <Badge variant="neutral">{product.fileType}</Badge>
                {product.status !== "approved" && (
                  <Badge variant="amber" className="capitalize">
                    {product.status}
                  </Badge>
                )}
              </div>

              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  {product.title}
                </h1>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-3xl font-black text-slate-950">
                    {formatCurrency(product.effectivePrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-base font-medium text-slate-400 line-through">
                      {formatCurrency(product.regularPrice)}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-600">
                    <FileArchive className="h-4 w-4 text-indigo-600" />
                    File Format
                  </span>
                  <span className="font-semibold text-slate-950">{product.fileType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-600">
                    <HardDrive className="h-4 w-4 text-indigo-600" />
                    File Size
                  </span>
                  <span className="font-semibold text-slate-950">
                    {product.fileSizeLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Last Updated</span>
                  <span className="font-semibold text-slate-950">
                    {formatDate(product.updatedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Total Sales</span>
                  <span className="font-semibold text-slate-950">{product.totalSales}</span>
                </div>
              </div>

              {viewerContext.hasPurchased ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    You already own this digital product!
                  </div>
                  <Link href="/dashboard/buyer/purchases" className="block">
                    <Button variant="emerald" size="lg" className="w-full">
                      <Download className="h-4 w-4" />
                      Go to My Downloads
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={handleBuyNow}
                  >
                    <Zap className="h-4 w-4" />
                    Buy Now ({formatCurrency(product.effectivePrice)})
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="w-full"
                    onClick={handleAddToCart}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {hasItem(product._id) ? "In Your Cart" : "Add to Cart"}
                  </Button>
                </div>
              )}

              {/* Seller info card */}
              <div className="border-t border-stone-200 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Created By
                </p>
                <Link
                  href={`/creators/${product.sellerId}`}
                  className="mt-3 flex items-center gap-3 rounded-xl border border-stone-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/40"
                >
                  {seller?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={seller.image}
                      alt={seller.storeName || product.sellerName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                      <UserCheck className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-950">
                      {seller?.storeName || product.sellerName}
                    </p>
                    <p className="truncate text-xs text-indigo-600">
                      View Creator Public Profile →
                    </p>
                  </div>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
