"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DollarSign, Download, Package, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AiAssistantPanel } from "@/components/marketplace/AiAssistantPanel";
import { Badge, Button, Card, EmptyState, PageLoader } from "@/components/ui/primitives";
import { apiFetch, ApiError, downloadPurchasedAsset } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { BuyerDashboardData } from "@/types";

export default function BuyerOverviewPage() {
  const [data, setData] = useState<BuyerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: BuyerDashboardData }>("/api/dashboard/buyer", {
      requireAuth: true,
    })
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(err instanceof ApiError ? err.message : "Failed to load dashboard.")
      )
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (orderId: string, productId: string, title: string) => {
    try {
      await downloadPurchasedAsset(orderId, productId, title);
      toast.success(`Downloading ${title}...`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Download failed.");
    }
  };

  return (
    <DashboardShell
      role="buyer"
      title="Buyer Overview"
      subtitle="Track your digital purchases, total spend, and unlocked downloads."
    >
      {loading ? (
        <PageLoader label="Loading your buyer metrics..." />
      ) : !data ? (
        <EmptyState
          title="Unable to load overview"
          description="Please refresh the page or check your backend connection."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Purchases
                </span>
                <ShoppingBag className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.totalPurchases}
              </p>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Spent
                </span>
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {formatCurrency(data.stats.totalSpent)}
              </p>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Downloadable Assets
                </span>
                <Package className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.downloadableProductsCount}
              </p>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Reviews
                </span>
                <Star className="h-5 w-5 text-amber-500" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.totalReviews}
              </p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-950">Recent Purchases</h2>
                <Link
                  href="/dashboard/buyer/purchases"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  View all
                </Link>
              </div>
              {data.recentPurchases.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No orders yet. Explore products to make your first purchase.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.recentPurchases.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between rounded-xl border border-stone-200 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-950">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-slate-500">
                          {order.items.length} item(s) • {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-950">
                          {formatCurrency(order.totalAmount)}
                        </p>
                        <Badge
                          variant={
                            order.paymentStatus === "paid"
                              ? "emerald"
                              : order.paymentStatus === "pending"
                              ? "amber"
                              : "rose"
                          }
                          className="capitalize"
                        >
                          {order.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-950">
                  Recently Accessed Downloads
                </h2>
                <Link
                  href="/dashboard/buyer/purchases"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Downloads
                </Link>
              </div>
              {data.recentDownloads.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Unlocked downloads appear here after verified payment.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.recentDownloads.map((item) => (
                    <div
                      key={`${item.orderId}-${item.productId}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-950">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.fileType} • {item.fileSizeLabel} • Downloaded{" "}
                          {item.downloadCount}x
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          void handleDownload(item.orderId, item.productId, item.title)
                        }
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <AiAssistantPanel />
        </div>
      )}
    </DashboardShell>
  );
}
