"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircle,
  Edit3,
  Eye,
  FileUp,
  Package,
  PlusCircle,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageLoader,
  Textarea,
} from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import {
  ALLOWED_PRODUCT_ACCEPT,
  ALLOWED_PRODUCT_EXTENSIONS,
  MAX_UPLOAD_MB,
  formatUploadFileSize,
  validateDigitalAssetFile,
} from "@/lib/upload-validation";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Product } from "@/types";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editShortDesc, setEditShortDesc] = useState("");
  const [editFullDesc, setEditFullDesc] = useState("");
  const [editRegularPrice, setEditRegularPrice] = useState("");
  const [editDiscountPrice, setEditDiscountPrice] = useState("");
  const [editDigitalFile, setEditDigitalFile] = useState<File | null>(null);
  const [editFileError, setEditFileError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Product[] }>(
        "/api/seller/products",
        { requireAuth: true }
      );
      setProducts(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadProducts);
  }, [loadProducts]);

  const openEdit = (product: Product) => {
    setEditing(product);
    setEditTitle(product.title);
    setEditShortDesc(product.shortDescription);
    setEditFullDesc(product.fullDescription);
    setEditRegularPrice(String(product.regularPrice));
    setEditDiscountPrice(
      product.discountPrice ? String(product.discountPrice) : ""
    );
    setEditDigitalFile(null);
    setEditFileError(null);
  };

  const handleEditFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) {
      setEditDigitalFile(null);
      setEditFileError(null);
      return;
    }

    const validationError = validateDigitalAssetFile(selected, { required: false });
    if (validationError) {
      setEditDigitalFile(null);
      setEditFileError(validationError);
      toast.error(validationError);
      e.target.value = "";
      return;
    }

    setEditDigitalFile(selected);
    setEditFileError(null);
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editDigitalFile) {
      const validationError = validateDigitalAssetFile(editDigitalFile, {
        required: false,
      });
      if (validationError) {
        setEditFileError(validationError);
        toast.error(validationError);
        return;
      }
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("title", editTitle);
      formData.append("shortDescription", editShortDesc);
      formData.append("fullDescription", editFullDesc);
      formData.append("regularPrice", editRegularPrice);
      formData.append("discountPrice", editDiscountPrice);
      if (editDigitalFile) {
        formData.append("digitalFile", editDigitalFile);
      }

      await apiFetch(`/api/seller/products/${editing._id}`, {
        method: "PATCH",
        requireAuth: true,
        body: formData,
      });
      toast.success("Product updated and resubmitted for Admin approval.");
      setEditing(null);
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId: string) => {
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/seller/products/${productId}`,
        { method: "DELETE", requireAuth: true }
      );
      toast.success(res.message);
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete product.");
    }
  };

  return (
    <DashboardShell
      role="seller"
      title="My Products"
      subtitle="Manage your digital listings, monitor approval statuses, and update assets."
    >
      <div className="mb-6 flex justify-end">
        <Link href="/dashboard/seller/products/add">
          <Button variant="primary">
            <PlusCircle className="h-4 w-4" />
            Add New Product
          </Button>
        </Link>
      </div>

      {loading ? (
        <PageLoader label="Loading your products..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No products submitted yet"
          description="Submit your first digital product package for Admin approval."
          action={
            <Link href="/dashboard/seller/products/add">
              <Button variant="primary">Add Product</Button>
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Sales</th>
                  <th className="px-5 py-3.5">Rating</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Created Date</th>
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
                        <div className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-xs text-rose-700">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          Rejected: {product.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{product.categoryName}</td>
                    <td className="px-5 py-4 font-semibold text-slate-950">
                      {formatCurrency(product.effectivePrice)}
                    </td>
                    <td className="px-5 py-4">{product.totalSales}</td>
                    <td className="px-5 py-4">
                      {product.averageRating > 0 ? product.averageRating.toFixed(1) : "—"}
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
                      <div className="flex justify-end gap-2">
                        <Link href={`/products/${product._id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(product)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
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

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="text-lg font-bold text-slate-950">Update Product</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Product Name
                </label>
                <Input
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Short Description
                </label>
                <Input
                  required
                  value={editShortDesc}
                  onChange={(e) => setEditShortDesc(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Full Description
                </label>
                <Textarea
                  required
                  value={editFullDesc}
                  onChange={(e) => setEditFullDesc(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Regular Price
                  </label>
                  <Input
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={editRegularPrice}
                    onChange={(e) => setEditRegularPrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Discount Price
                  </label>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={editDiscountPrice}
                    onChange={(e) => setEditDiscountPrice(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Replace Private Digital File (Optional, max {MAX_UPLOAD_MB} MB)
                </label>
                <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4">
                  <label className="flex cursor-pointer flex-col items-center justify-center text-center">
                    <UploadCloud className="h-6 w-6 text-indigo-600" />
                    <span className="mt-1.5 text-xs font-semibold text-slate-900">
                      Choose replacement file ({editing.fileName})
                    </span>
                    <span className="mt-1 text-[11px] text-slate-500">
                      Permitted: {ALLOWED_PRODUCT_EXTENSIONS.join(", ")} (max {MAX_UPLOAD_MB} MB)
                    </span>
                    <input
                      type="file"
                      className="sr-only"
                      accept={ALLOWED_PRODUCT_ACCEPT}
                      onChange={handleEditFileSelect}
                    />
                  </label>
                  {editFileError && (
                    <div
                      role="alert"
                      className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{editFileError}</span>
                    </div>
                  )}
                  {editDigitalFile && !editFileError && (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs">
                      <span className="flex items-center gap-2 font-semibold text-slate-900">
                        <FileUp className="h-4 w-4 text-indigo-600" />
                        {editDigitalFile.name}
                      </span>
                      <span className="text-slate-600">
                        {formatUploadFileSize(editDigitalFile.size)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-xs text-amber-700">
                Updating product details will return the listing to Pending for Admin re-approval.
              </p>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={saving}>
                  Save &amp; Resubmit
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
