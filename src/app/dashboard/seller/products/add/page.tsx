"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { FileUp, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import type { Category } from "@/types";

export default function SellerAddProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [previewImagesText, setPreviewImagesText] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [digitalFile, setDigitalFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => {
        setCategories(res.data);
        if (res.data[0]) setCategoryId(res.data[0]._id);
      })
      .catch(() => {});
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!digitalFile) {
      toast.error("Please select a private digital product file to upload.");
      return;
    }

    const reg = Number(regularPrice);
    const disc = discountPrice.trim() ? Number(discountPrice) : null;
    if (disc !== null && (disc <= 0 || disc >= reg)) {
      toast.error("Discount price must be greater than $0 and lower than regular price.");
      return;
    }

    const previewImages = previewImagesText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("categoryId", categoryId);
    formData.append("shortDescription", shortDescription.trim());
    formData.append("fullDescription", fullDescription.trim());
    formData.append("thumbnailUrl", thumbnailUrl.trim());
    formData.append("previewImages", JSON.stringify(previewImages));
    formData.append("regularPrice", regularPrice);
    if (disc !== null) formData.append("discountPrice", String(disc));
    formData.append("tags", tagsText);
    formData.append("digitalFile", digitalFile);

    setSubmitting(true);
    try {
      await apiFetch("/api/seller/products", {
        method: "POST",
        requireAuth: true,
        body: formData,
      });
      toast.success("Product submitted! It is now Pending Admin approval.");
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to submit product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      role="seller"
      title="Add New Digital Product"
      subtitle="Upload your asset package securely. New submissions start in Pending status."
    >
      <Card className="max-w-4xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Product Name
              </label>
              <Input
                required
                placeholder="e.g. SaaSFlow Next.js 16 Admin Kit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Category
              </label>
              <Select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Short Description
            </label>
            <Input
              required
              maxLength={320}
              placeholder="Concise one-line pitch for marketplace product cards"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Full Description
            </label>
            <Textarea
              required
              rows={5}
              placeholder="Include included files, tech stack, setup instructions, and license details..."
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Thumbnail Image URL
              </label>
              <Input
                type="url"
                required
                placeholder="https://images.unsplash.com/..."
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Tags (comma-separated)
              </label>
              <Input
                placeholder="nextjs, tailwind, dashboard, typescript"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Preview Image URLs (one per line or comma-separated)
            </label>
            <Textarea
              rows={2}
              placeholder="https://.../preview-1.png, https://.../preview-2.png"
              value={previewImagesText}
              onChange={(e) => setPreviewImagesText(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Regular Price (USD)
              </label>
              <Input
                type="number"
                min={1}
                step="0.01"
                required
                placeholder="49.00"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Discount Price (Optional, USD)
              </label>
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder="29.00"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-5">
            <label className="flex cursor-pointer flex-col items-center justify-center text-center">
              <UploadCloud className="h-8 w-8 text-indigo-600" />
              <span className="mt-2 text-sm font-semibold text-slate-950">
                Upload Private Digital Product File
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Permitted: .zip, .pdf, .fig, .sketch, .psd, .ai, .svg, .pptx, .docx, .epub, .json
                (stored privately, max 50MB)
              </span>
              <input
                type="file"
                className="sr-only"
                accept=".zip,.pdf,.fig,.sketch,.psd,.ai,.svg,.pptx,.docx,.epub,.json,.gz"
                onChange={(e) => setDigitalFile(e.target.files?.[0] ?? null)}
              />
            </label>

            {digitalFile && (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-900">
                  <FileUp className="h-4 w-4 text-indigo-600" />
                  {digitalFile.name}
                </span>
                <span className="text-slate-600">
                  {digitalFile.name.split(".").pop()?.toUpperCase()} •{" "}
                  {formatBytes(digitalFile.size)}
                </span>
              </div>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" loading={submitting}>
            Submit Product for Approval
          </Button>
        </form>
      </Card>
    </DashboardShell>
  );
}
