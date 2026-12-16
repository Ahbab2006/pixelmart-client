"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Archive, Check, Eye, Package, Trash2, X } from "lucide-react";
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
import type { Product } from "@/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<Product | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const loadProducts = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (search.trim()) qs.set("search", search.trim());
      const res = await apiFetch<{ success: boolean; data: Product[] }>(
        `/api/admin/products?${qs.toString()}`,
        { requireAuth: true }
      );
      setProducts(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    void Promise.resolve().then(loadProducts);
  }, [loadProducts]);

  const updateProductStatus = async (
    productId: string,
    status: "approved" | "rejected" | "archived",
    reason = ""
  ) => {
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/admin/products/${productId}/status`,
        {
          method: "PATCH",
          requireAuth: true,
          body: JSON.stringify({ status, rejectionReason: reason }),
        }
      );
      toast.success(res.message);
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update status.");
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    if (rejectionReason.trim().length < 5) {
      toast.error("Rejection reason is required (at least 5 characters).");
      return;
    }
    await updateProductStatus(rejectTarget._id, "rejected", rejectionReason.trim());
    setRejectTarget(null);
    setRejectionReason("");
  };

  const handleDelete = async (productId: string) => {
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/admin/products/${productId}`,
        { method: "DELETE", requireAuth: true }
      );
      toast.success(res.message);
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Delete failed.");
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="Product Management"
      subtitle="Approve, reject with feedback, archive, or delete seller submissions."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <Input
          placeholder="Search product, seller, or category..."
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
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </Select>
      </div>

      {loading ? (
        <PageLoader label="Loading products..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No matching products"
          description="No submissions match your current filters."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Seller</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-950">{product.title}</p>
                      <p className="text-xs text-slate-500">
                        {product.fileType} • {product.fileSizeLabel}
                      </p>
                      {product.status === "rejected" && product.rejectionReason && (
                        <p className="mt-1 text-xs text-rose-700">
                          Reason: {product.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-700">{product.sellerName}</td>
                    <td className="px-5 py-4 text-slate-600">{product.categoryName}</td>
                    <td className="px-5 py-4 font-semibold">
                      {formatCurrency(product.effectivePrice)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          product.status === "approved"
                            ? "emerald"
                            : product.status === "pending"
                            ? "amber"
                            : product.status === "rejected"
                            ? "rose"
                            : "neutral"
                        }
                        className="capitalize"
                      >
                        {product.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(product.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1.5">
                        <Link href={`/products/${product._id}`}>
                          <Button variant="outline" size="sm" title="View">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        {product.status !== "approved" && (
                          <Button
                            variant="emerald"
                            size="sm"
                            title="Approve"
                            onClick={() =>
                              void updateProductStatus(product._id, "approved")
                            }
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {product.status !== "rejected" && (
                          <Button
                            variant="danger"
                            size="sm"
                            title="Reject"
                            onClick={() => {
                              setRejectTarget(product);
                              setRejectionReason("");
                            }}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {product.status !== "archived" && (
                          <Button
                            variant="outline"
                            size="sm"
                            title="Archive"
                            onClick={() =>
                              void updateProductStatus(product._id, "archived")
                            }
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="danger"
                          size="sm"
                          title="Delete"
                          onClick={() => void handleDelete(product._id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-md space-y-4 p-6">
            <h2 className="text-lg font-bold text-slate-950">Reject Product</h2>
            <p className="text-xs text-slate-600">
              Enter a rejection reason for{" "}
              <span className="font-semibold">{rejectTarget.title}</span>. This will be
              shown to the Seller.
            </p>
            <Input
              placeholder="e.g. Missing setup documentation or broken preview thumbnails."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleReject()}>
                Reject Product
              </Button>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
