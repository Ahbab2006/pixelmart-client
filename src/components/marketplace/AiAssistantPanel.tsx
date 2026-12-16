"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowUpRight, Sparkles, Wand2 } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types";

interface AiRecommendationItem {
  reason: string;
  product: Product;
}

interface AiRecommendResponse {
  success: boolean;
  data: {
    summary: string;
    recommendations: AiRecommendationItem[];
  };
}

const SAMPLE_PROMPTS = [
  "SaaS landing page Next.js template with Tailwind",
  "Clean Figma UI kit for fintech mobile app",
  "Full-stack ecommerce boilerplate source code",
];

export function AiAssistantPanel() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<AiRecommendationItem[]>([]);

  const submitQuery = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      setError("Please describe what kind of digital asset you need (at least 3 characters).");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch<AiRecommendResponse>("/api/ai/recommend", {
        method: "POST",
        body: JSON.stringify({ query: trimmed }),
      });
      setSummary(res.data.summary);
      setRecommendations(res.data.recommendations);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to reach the AI recommendation service right now.";
      setError(msg);
      setSummary(null);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(query);
  };

  return (
    <Card className="overflow-hidden border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-stone-50 p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <Badge variant="indigo" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            AI Product Discovery Assistant
          </Badge>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Describe your project and get matched assets
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Our backend AI assistant searches real approved marketplace listings to recommend
            the best templates, UI kits, and code packages for your stack.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Modern dark dashboard UI kit under $40..."
              className="h-11 flex-1 rounded-xl border border-stone-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
            <Button type="submit" loading={loading} size="lg" className="h-11 shrink-0">
              <Wand2 className="h-4 w-4" />
              Recommend
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  void submitQuery(sample);
                }}
                className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>
      </div>

      {loading && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-44 animate-pulse rounded-2xl bg-stone-200/70" />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">AI Recommendation Unavailable</p>
            <p className="mt-0.5 text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {summary && !loading && !error && (
        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm text-slate-800">
            <span className="font-semibold text-indigo-700">Assistant summary: </span>
            {summary}
          </div>

          {recommendations.length === 0 ? (
            <p className="text-sm text-slate-600">
              No exact approved matches were found for that prompt. Try broadening your keywords.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recommendations.map(({ product, reason }) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="group flex flex-col rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-md"
                >
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-stone-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.thumbnailUrl}
                      alt={product.title}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <Badge variant="indigo">{product.categoryName}</Badge>
                    <span className="text-sm font-bold text-slate-950">
                      {formatCurrency(product.effectivePrice)}
                    </span>
                  </div>
                  <h4 className="mt-2 line-clamp-1 text-sm font-bold text-slate-950 group-hover:text-indigo-600">
                    {product.title}
                  </h4>
                  <p className="mt-1 line-clamp-2 flex-1 text-xs text-slate-600">{reason}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                    Inspect Asset <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
