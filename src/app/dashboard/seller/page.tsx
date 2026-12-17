"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DollarSign, Package, PlusCircle, Star, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AiAssistantPanel } from "@/components/marketplace/AiAssistantPanel";
import { Badge, Button, Card, EmptyState, PageLoader } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { SellerDashboardData } from "@/types";

export default function SellerOverviewPage() {
  const [data, setData] = useState<SellerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: SellerDashboardData }>("/api/dashboard/seller", {
      requireAuth: true,
    })
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(err instanceof ApiError ? err.message : "Failed to load seller stats.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      role="seller"
      title="Seller Overview"
      subtitle="Live performance metrics, product approvals, and monthly net earnings."
    >
      {loading ? (
        <PageLoader label="Loading seller analytics..." />
      ) : !data ? (
        <EmptyState
          title="Unable to load seller dashboard"
          description="Please check that the Express server is running and try again."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Products
                </span>
                <Package className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.totalProducts}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.stats.approvedProducts} approved • {data.stats.pendingProducts} pending •{" "}
                {data.stats.rejectedProducts} rejected
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Sales
                </span>
                <TrendingUp className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.totalSales}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Gross volume: {formatCurrency(data.stats.grossSales)}
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Net Earnings (90%)
                </span>
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-emerald-700">
                {formatCurrency(data.stats.estimatedEarnings)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Platform fee (10%): {formatCurrency(data.stats.platformCommission)}
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Avg Product Rating
                </span>
                <Star className="h-5 w-5 text-amber-500" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.averageRating > 0 ? data.stats.averageRating.toFixed(1) : "—"}
              </p>
              <p className="mt-1 text-xs text-slate-500">Across reviewed products</p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-950">
                    Monthly Sales &amp; Net Earnings
                  </h2>
                  <p className="text-xs text-slate-500">
                    Aggregated from verified paid orders
                  </p>
                </div>
                <Link href="/dashboard/seller/products/add">
                  <Button size="sm" variant="primary">
                    <PlusCircle className="h-4 w-4" />
                    Add Product
                  </Button>
                </Link>
              </div>

              {data.monthlyStats.length === 0 ? (
                <div className="flex h-64 items-center justify-center rounded-xl bg-stone-50 text-sm text-slate-500">
                  Monthly chart data will appear once your products record paid sales.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.monthlyStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="gross" name="Gross ($)" fill="#6366f1" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="earnings" name="Net Earnings ($)" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card className="p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-950">Best-Selling Products</h2>
                <Link
                  href="/dashboard/seller/products"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  All products
                </Link>
              </div>
              {data.bestSellingProducts.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No approved products yet. Submit your first digital asset to start selling.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.bestSellingProducts.map((product) => (
                    <div
                      key={product._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-950">
                          {product.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {product.categoryName} • {formatCurrency(product.effectivePrice)}
                        </p>
                      </div>
                      <Badge variant="emerald">{product.totalSales} sales</Badge>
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
