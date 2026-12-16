"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageLoader,
  Select,
} from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { PaymentSummary } from "@/types";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentSummary[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PaymentSummary | null>(null);

  const loadPayments = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter !== "all") qs.set("status", statusFilter);
      const res = await apiFetch<{ success: boolean; data: PaymentSummary[] }>(
        `/api/admin/payments?${qs.toString()}`,
        { requireAuth: true }
      );
      setPayments(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load payments.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void Promise.resolve().then(loadPayments);
  }, [loadPayments]);

  return (
    <DashboardShell
      role="admin"
      title="Payment Management"
      subtitle="Audit Stripe transactions and server-side validation metadata."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <Input
          placeholder="Search by Transaction ID or Order..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-72"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-44"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      {loading ? (
        <PageLoader label="Loading payments..." />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No payment records yet"
          description="Stripe payment logs appear here when checkout sessions are initiated."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-5 py-3.5">Buyer</th>
                  <th className="px-5 py-3.5">Gateway</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Validation Date</th>
                  <th className="px-5 py-3.5 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-950">
                      {payment.transactionId}
                    </td>
                    <td className="px-5 py-4 font-semibold">{payment.orderNumber}</td>
                    <td className="px-5 py-4 text-slate-600">{payment.buyerEmail}</td>
                    <td className="px-5 py-4 uppercase text-xs font-semibold">
                      {payment.gateway}
                    </td>
                    <td className="px-5 py-4 font-bold">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          payment.status === "paid"
                            ? "emerald"
                            : payment.status === "pending"
                            ? "amber"
                            : "rose"
                        }
                        className="capitalize"
                      >
                        {payment.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(payment.validatedAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(payment)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-bold text-slate-950">
                Gateway Validation Details
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p>
                <span className="font-semibold">Transaction:</span>{" "}
                {selected.transactionId}
              </p>
              <p>
                <span className="font-semibold">Order:</span> {selected.orderNumber}
              </p>
              <p>
                <span className="font-semibold">Gateway Status:</span>{" "}
                {selected.validationDetails?.paymentStatus || selected.status}
              </p>
              <p>
                <span className="font-semibold">Verification Source:</span>{" "}
                {selected.validationDetails?.verifiedSource || "pending"}
              </p>
              <p>
                <span className="font-semibold">Validated At:</span>{" "}
                {formatDate(selected.validatedAt)}
              </p>
              <p className="text-xs text-slate-500 pt-2">
                Sensitive Stripe cardholder tokens are never stored or exposed.
              </p>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
