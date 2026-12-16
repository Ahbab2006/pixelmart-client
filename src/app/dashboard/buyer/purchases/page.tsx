"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, Eye, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Badge, Button, Card, EmptyState, PageLoader } from "@/components/ui/primitives";
import { apiFetch, ApiError, downloadPurchasedAsset } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order, PaymentSummary } from "@/types";

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Order[] }>("/api/orders/my-purchases", {
      requireAuth: true,
    })
      .then((res) => setOrders(res.data))
      .catch((err) =>
        toast.error(err instanceof ApiError ? err.message : "Failed to load orders.")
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
      title="My Purchases"
      subtitle="View order details, payment receipts, and download your digital files."
    >
      {loading ? (
        <PageLoader label="Loading purchase history..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="No purchases yet"
          description="You have not placed any orders yet. Discover digital templates and tools in the marketplace."
          action={
            <Link href="/products">
              <Button variant="primary">Explore Products</Button>
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-5 py-3.5">Purchase Date</th>
                  <th className="px-5 py-3.5">Purchased Products</th>
                  <th className="px-5 py-3.5">Total Amount</th>
                  <th className="px-5 py-3.5">Payment Status</th>
                  <th className="px-5 py-3.5">Order Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-950">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1.5">
                        {order.items.map((item) => (
                          <div key={item.productId} className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">{item.title}</span>
                            {order.paymentStatus === "paid" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleDownload(
                                    order._id,
                                    item.productId,
                                    item.title
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                              >
                                <Download className="h-3 w-3" />
                                Download
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-950">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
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
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          order.orderStatus === "completed" ? "indigo" : "neutral"
                        }
                        className="capitalize"
                      >
                        {order.orderStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-xl p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-slate-500">
                  Placed on {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              {typeof selectedOrder.paymentId === "object" && selectedOrder.paymentId && (
                <div className="rounded-xl bg-stone-50 p-3.5 text-xs space-y-1">
                  <p>
                    <span className="font-semibold">Transaction ID:</span>{" "}
                    {(selectedOrder.paymentId as PaymentSummary).transactionId}
                  </p>
                  <p>
                    <span className="font-semibold">Gateway:</span>{" "}
                    {(selectedOrder.paymentId as PaymentSummary).gateway.toUpperCase()}
                  </p>
                  <p>
                    <span className="font-semibold">Validated:</span>{" "}
                    {formatDate((selectedOrder.paymentId as PaymentSummary).validatedAt)}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between rounded-xl border border-stone-200 p-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-950">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {item.fileType} • {item.fileSizeLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">
                        {formatCurrency(item.unitPrice)}
                      </span>
                      {selectedOrder.paymentStatus === "paid" && (
                        <Button
                          size="sm"
                          variant="emerald"
                          onClick={() =>
                            void handleDownload(
                              selectedOrder._id,
                              item.productId,
                              item.title
                            )
                          }
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between border-t border-stone-200 pt-3 font-bold text-slate-950">
                <span>Total Paid</span>
                <span>{formatCurrency(selectedOrder.totalAmount)}</span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
