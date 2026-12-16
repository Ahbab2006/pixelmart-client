"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, EmptyState, PageLoader } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { SellerSaleItem } from "@/types";

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SellerSaleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: SellerSaleItem[] }>("/api/orders/seller/sales", {
      requireAuth: true,
    })
      .then((res) => setSales(res.data))
      .catch((err) =>
        toast.error(err instanceof ApiError ? err.message : "Failed to load sales.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      role="seller"
      title="Sales History"
      subtitle="Verified paid order items for your digital products (10% platform commission)."
    >
      {loading ? (
        <PageLoader label="Loading sales ledger..." />
      ) : sales.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="No verified sales yet"
          description="Sales appear here automatically once buyers complete verified Stripe payments for your products."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Purchase Date</th>
                  <th className="px-5 py-3.5">Qty</th>
                  <th className="px-5 py-3.5">Gross Sale</th>
                  <th className="px-5 py-3.5">Commission (10%)</th>
                  <th className="px-5 py-3.5">Net Earnings (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {sales.map((item, idx) => (
                  <tr key={`${item.orderId}-${item.productId}-${idx}`} className="hover:bg-stone-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-950">
                      {item.orderNumber}
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {item.productTitle}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(item.purchaseDate)}
                    </td>
                    <td className="px-5 py-4">{item.quantity}</td>
                    <td className="px-5 py-4 font-medium">
                      {formatCurrency(item.grossSale)}
                    </td>
                    <td className="px-5 py-4 text-rose-600">
                      -{formatCurrency(item.commissionAmount)}
                    </td>
                    <td className="px-5 py-4 font-bold text-emerald-700">
                      {formatCurrency(item.netEarnings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </DashboardShell>
  );
}
