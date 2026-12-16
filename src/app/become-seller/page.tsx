"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Card, Input, PageLoader, Textarea } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";

export default function BecomeSellerPage() {
  const { user, isAuthenticated, isLoading, refreshUser } = useAuth();

  const [storeName, setStoreName] = useState(user?.sellerApplication?.storeName || "");
  const [storeDescription, setStoreDescription] = useState(
    user?.sellerApplication?.storeDescription || ""
  );
  const [portfolioUrl, setPortfolioUrl] = useState(
    user?.sellerApplication?.portfolioUrl || ""
  );
  const [expertise, setExpertise] = useState(user?.sellerApplication?.expertise || "");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/users/seller-application", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({
          storeName,
          storeDescription,
          portfolioUrl,
          expertise,
        }),
      });
      await refreshUser();
      toast.success("Seller application submitted! Awaiting Admin review.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  const appStatus = user?.sellerApplication?.status ?? "none";

  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="indigo">Creator Partnership</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Become a PixelMart Seller
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Publish your digital products to thousands of builders and keep 90% net earnings
            on every verified sale (10% platform fee).
          </p>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <PageLoader label="Checking account status..." />
          ) : !isAuthenticated || !user ? (
            <Card className="p-8 text-center">
              <Store className="mx-auto h-10 w-10 text-indigo-600" />
              <h2 className="mt-4 text-xl font-bold text-slate-950">
                Sign in as a Buyer to Apply
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                Every PixelMart creator starts with a verified Buyer account before submitting
                their storefront application for Admin review.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link href="/login?redirect=/become-seller">
                  <Button variant="primary">Login to Apply</Button>
                </Link>
                <Link href="/register?redirect=/become-seller">
                  <Button variant="outline">Create Buyer Account</Button>
                </Link>
              </div>
            </Card>
          ) : user.role === "seller" || user.role === "admin" ? (
            <Card className="p-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h2 className="mt-4 text-xl font-bold text-slate-950">
                You already have Seller access
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Your account ({user.role}) is active. Head to your dashboard to upload and
                manage products.
              </p>
              <Link
                href={user.role === "admin" ? "/dashboard/admin" : "/dashboard/seller"}
                className="mt-6 inline-block"
              >
                <Button variant="primary">Open Dashboard</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-6">
              {appStatus === "pending" && (
                <Card className="border-amber-200 bg-amber-50/70 p-6">
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 text-amber-600" />
                    <div>
                      <h2 className="text-base font-bold text-amber-950">
                        Application Status: Pending Review
                      </h2>
                      <p className="mt-1 text-sm text-amber-800">
                        Your storefront application for{" "}
                        <span className="font-semibold">
                          {user.sellerApplication?.storeName}
                        </span>{" "}
                        is currently being reviewed by an Admin. Seller Dashboard access unlocks
                        automatically once approved.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {appStatus === "rejected" && (
                <Card className="border-rose-200 bg-rose-50/70 p-6">
                  <div className="flex items-start gap-3">
                    <XCircle className="mt-0.5 h-5 w-5 text-rose-600" />
                    <div>
                      <h2 className="text-base font-bold text-rose-950">
                        Application Status: Rejected
                      </h2>
                      <p className="mt-1 text-sm text-rose-800">
                        Reason:{" "}
                        {user.sellerApplication?.rejectionReason ||
                          "Please provide more details about your digital products."}
                      </p>
                      <p className="mt-1 text-xs text-rose-700">
                        You may update your information below and submit a new application.
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {appStatus !== "pending" && (
                <Card className="p-6 sm:p-8">
                  <h2 className="text-xl font-bold text-slate-950">
                    Seller Storefront Application
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Tell us about your brand and the digital products you plan to publish.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Store Name
                      </label>
                      <Input
                        required
                        placeholder="e.g. CraftUI Studio"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Store Description
                      </label>
                      <Textarea
                        required
                        placeholder="Describe your digital products, target audience, and quality standards (at least 20 characters)..."
                        value={storeDescription}
                        onChange={(e) => setStoreDescription(e.target.value)}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                          Portfolio / GitHub / Dribbble URL (Optional)
                        </label>
                        <Input
                          type="url"
                          placeholder="https://github.com/yourhandle"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                          Primary Asset Focus
                        </label>
                        <Input
                          placeholder="e.g. Next.js Templates, Figma UI Kits"
                          value={expertise}
                          onChange={(e) => setExpertise(e.target.value)}
                        />
                      </div>
                    </div>

                    <Button type="submit" variant="primary" size="lg" loading={submitting}>
                      Submit Seller Application
                    </Button>
                  </form>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
