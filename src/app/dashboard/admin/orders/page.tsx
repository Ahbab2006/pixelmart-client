"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, ShoppingBag, X } from "lucide-react";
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
import {
  DEFAULT_ADMIN_ORDERS_PAGE_SIZE,
  buildAdminOrdersQueryString,
} from "@/lib/pagination";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order, PaginationMeta } from "@/types";

interface AdminOrdersResponse {
  success: boolean;
  data: Order[];
  pagination?: PaginationMeta;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_ADMIN_ORDERS_PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);

  const loadOrders = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const qs = buildAdminOrdersQueryString({
        search,
        status: statusFilter,
        page,
        limit: pageSize,
      });
      const res = await apiFetch<AdminOrdersResponse>(
        `/api/admin/orders?${qs}`,
        { requireAuth: true }
      );
      setOrders(res.data);
      setPagination(
        res.pagination ?? {
          totalCount: res.data.length,
          currentPage: page,
          totalPages: 1,
          pageSize,
          hasNextPage: false,
          hasPrevPage: page > 1,
        }
      );
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, pageSize]);

  useEffect(() => {
    void Promise.resolve().then(loadOrders);
  }, [loadOrders]);

  return (
    <DashboardShell
      role="admin"
      title="Order Management"
      subtitle="Monitor marketplace orders. Payment status is strictly Stripe-verified."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Search by Order ID or Buyer Email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-72"
          />
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-44"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          {pagination && (
            <span>
              Showing{" "}
              <span className="font-semibold text-slate-950">{orders.length}</span> of{" "}
              <span className="font-semibold text-slate-950">
                {pagination.totalCount}
              </span>{" "}
              orders
            </span>
          )}
          <Select
            aria-label="Orders per page"
            value={String(pageSize)}
            onChange={(e) => {
              setPageSize(Number(e.target.value) || DEFAULT_ADMIN_ORDERS_PAGE_SIZE);
              setPage(1);
            }}
            className="h-9 w-32"
          >
            <option value="5">5 / page</option>
            <option value="10">10 / page</option>
            <option value="20">20 / page</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="No orders found"
          description="Marketplace orders will appear here once buyers initiate checkout."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-5 py-3.5">Buyer</th>
                  <th className="px-5 py-3.5">Products</th>
                  <th className="px-5 py-3.5">Total Amount</th>
                  <th className="px-5 py-3.5">Order Status</th>
                  <th className="px-5 py-3.5">Order Date</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-950">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">{order.buyerName}</p>
                      <p className="text-xs text-slate-500">{order.buyerEmail}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {order.items.map((item) => item.title).join(", ")}
                    </td>
                    <td className="px-5 py-4 font-bold">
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
                        {order.paymentStatus} / {order.orderStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(order)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 bg-white px-5 py-3.5">
              <p className="text-xs text-slate-600">
                Page <span className="font-semibold text-slate-950">{pagination.currentPage}</span> of{" "}
                <span className="font-semibold text-slate-950">{pagination.totalPages}</span> (
                {pagination.pageSize} per page)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                  const p = idx + 1;
                  return (
                    <Button
                      key={p}
                      variant={p === pagination.currentPage ? "primary" : "outline"}
                      size="sm"
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </Button>
                  );
                })}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-lg p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-bold text-slate-950">
                Order {selected.orderNumber}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p>
                <span className="font-semibold">Buyer:</span> {selected.buyerName} (
                {selected.buyerEmail})
              </p>
              <p>
                <span className="font-semibold">Payment Status:</span>{" "}
                {selected.paymentStatus}
              </p>
              <div className="space-y-2 border-t border-stone-200 pt-3">
                {selected.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between rounded-xl bg-stone-50 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-slate-500">Seller: {item.sellerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatCurrency(item.unitPrice)}</p>
                      <p className="text-slate-500">
                        Fee: {formatCurrency(item.commissionAmount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
