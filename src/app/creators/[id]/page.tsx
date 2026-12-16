"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { UserCheck } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { Badge, Button, Card, PageLoader } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Product } from "@/types";

interface CreatorProfileResponse {
  success: boolean;
  data: {
    creator: {
      _id: string;
      name: string;
      image?: string;
      bio?: string;
      storeName?: string;
      storeDescription?: string;
      createdAt: string;
    };
    products: Product[];
  };
}

export default function CreatorPublicProfilePage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<CreatorProfileResponse["data"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const creatorId = params?.id;
    if (!creatorId) return;
    let active = true;
    void Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return apiFetch<CreatorProfileResponse>(`/api/users/creators/${creatorId}`);
      })
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.message : "Creator profile unavailable.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params?.id]);

  if (loading) {
    return (
      <PublicShell>
        <PageLoader label="Loading creator storefront..." />
      </PublicShell>
    );
  }

  if (error || !data) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-slate-950">Creator Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link href="/products" className="mt-6 inline-block">
            <Button variant="primary">Explore Products</Button>
          </Link>
        </div>
      </PublicShell>
    );
  }

  const { creator, products } = data;

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {creator.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={creator.image}
                alt={creator.storeName || creator.name}
                className="h-20 w-20 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <UserCheck className="h-9 w-9" />
              </div>
            )}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="indigo">Verified Creator</Badge>
                <span className="text-xs text-slate-500">
                  Member since {formatDate(creator.createdAt)}
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                {creator.storeName || creator.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {creator.storeDescription ||
                  creator.bio ||
                  "Independent digital asset studio on PixelMart."}
              </p>
            </div>
          </div>
        </Card>

        <div className="mt-10">
          <h2 className="mb-6 text-xl font-bold text-slate-950">
            Published Assets ({products.length})
          </h2>
          {products.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-600">
              This creator has no approved products yet.
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
