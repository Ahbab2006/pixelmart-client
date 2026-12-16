"use client";

import { useEffect, useState } from "react";
import { DollarSign, Percent, Wallet } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, PageLoader } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { SellerDashboardData, SellerSaleItem } from "@/types";

export default function SellerEarningsPage() {
  const [summary, setSummary] = useState<SellerDashboardData["stats"] | null>(null);
  const [sales, setSales] = useState<SellerSaleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ success: boolean; data: SellerDashboardData }>("/api/dashboard/seller", {
        requireAuth: true,
      }),
      apiFetch<{ success: boolean; data: SellerSaleItem[] }>("/api/orders/seller/sales", {
        requireAuth: true,
      }),
    ])
      .then(([dashRes, salesRes]) => {
        setSummary(dashRes.data.stats);
        setSales(salesRes.data);
      })
      .catch((err) =>
        toast.error(err instanceof ApiError ? err.message : "Failed to load earnings.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      role="seller"
      title="Earnings & Commission"
      subtitle="Transparent 90% Seller net share and 10% platform commission reporting."
    >
      {loading ? (
        <PageLoader label="Calculating earnings..." />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-3">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Gross Sales
                </span>
                <DollarSign className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {formatCurrency(summary?.grossSales ?? 0)}
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Platform Commission (10%)
                </span>
                <Percent className="h-5 w-5 text-rose-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-rose-700">
                {formatCurrency(summary?.platformCommission ?? 0)}
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Estimated Net Earnings (90%)
                </span>
                <Wallet className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-emerald-700">
                {formatCurrency(summary?.estimatedEarnings ?? 0)}
              </p>
            </Card>
          </div>

          <Card className="p-6">
            <h2 className="mb-4 text-base font-bold text-slate-950">
              Verified Earnings History
            </h2>
            {sales.length === 0 ? (
              <p className="text-sm text-slate-500">
                No verified paid sales recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Gross</th>
                      <th className="px-4 py-3">10% Fee</th>
                      <th className="px-4 py-3">90% Net</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {sales.map((row, idx) => (
                      <tr key={`${row.orderId}-${idx}`}>
                        <td className="px-4 py-3 text-slate-600">
                          {formatDate(row.purchaseDate)}
                        </td>
                        <td className="px-4 py-3 font-semibold">{row.orderNumber}</td>
                        <td className="px-4 py-3">{row.productTitle}</td>
                        <td className="px-4 py-3">{formatCurrency(row.grossSale)}</td>
                        <td className="px-4 py-3 text-rose-600">
                          -{formatCurrency(row.commissionAmount)}
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-700">
                          {formatCurrency(row.netEarnings)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
