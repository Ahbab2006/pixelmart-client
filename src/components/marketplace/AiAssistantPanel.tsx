"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Info,
  RotateCcw,
  Shield,
  Sparkles,
  Store,
  User as UserIcon,
  Wand2,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type {
  AiAssistantResult,
  AiHighlight,
  AiRecommendationItem,
  UserRole,
} from "@/types";

interface AiRecommendResponse {
  success: boolean;
  data: {
    summary: string;
    recommendations: AiRecommendationItem[];
  };
}

interface AiAssistantResponse {
  success: boolean;
  data: AiAssistantResult;
}

interface ConversationMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  timezone?: string;
  dateLabel?: string;
  highlights?: AiHighlight[];
  recommendations?: AiRecommendationItem[];
  limitations?: string[];
  emptyCatalogMatch?: boolean;
}

let messageSequence = 0;
function createMessageId(prefix: "u" | "a"): string {
  messageSequence += 1;
  return `${prefix}-${messageSequence}`;
}

const GUEST_PROMPTS = [
  "Find the best portfolio template under $30",
  "SaaS landing page Next.js template with Tailwind",
  "Clean Figma UI kit for fintech mobile app",
];

const ROLE_CONFIG: Record<
  UserRole,
  {
    badgeLabel: string;
    title: string;
    description: string;
    placeholder: string;
    prompts: string[];
  }
> = {
  buyer: {
    badgeLabel: "Buyer AI Assistant",
    title: "Discover assets & check your purchases",
    description:
      "Ask about approved digital products, compare prices and ratings, or review your personal purchase history and order statuses.",
    placeholder: "e.g. Find the best portfolio template under $30 or show my purchases...",
    prompts: [
      "Find the best portfolio template under $30.",
      "Show me products related to React.",
      "How many products have I purchased and what are my order statuses?",
      "How many products are available in Website Templates?",
    ],
  },
  seller: {
    badgeLabel: "Seller Business AI",
    title: "Track your store sales, 90% earnings & products",
    description:
      "Ask deterministic questions about your today and monthly sales, gross revenue, 10% platform commission, 90% net earnings, and approval statuses (Asia/Dhaka).",
    placeholder: "e.g. How much did I earn today? Which product sold the most this month?",
    prompts: [
      "How much did I earn today?",
      "Which product sold the most this month?",
      "How many products do I have by approval status?",
      "How are my sales performing compared with last month?",
    ],
  },
  admin: {
    badgeLabel: "Admin Operations AI",
    title: "Marketplace analytics & moderation intelligence",
    description:
      "Query verified marketplace-wide revenue, 10% platform commission, user & seller application counts, product moderation queues, payments, and reviews (Asia/Dhaka).",
    placeholder: "e.g. How many products are pending approval? Summarize today's marketplace performance...",
    prompts: [
      "How many products are pending approval?",
      "Summarize today's marketplace performance.",
      "How many seller applications are pending, approved today, or rejected today?",
      "Show payment status breakdown and today's reviews.",
    ],
  },
};

function AiAssistantPanelInner({
  activeRole,
  authLoading,
}: {
  activeRole: UserRole | null;
  authLoading: boolean;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);

  const submitQuery = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      setError("Please enter at least 3 characters to ask the PixelMart AI assistant.");
      return;
    }

    const userMsg: ConversationMessage = {
      id: createMessageId("u"),
      sender: "user",
      content: trimmed,
    };

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.sender,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);
    setError(null);

    try {
      if (activeRole) {
        const res = await apiFetch<AiAssistantResponse>(`/api/ai/assistant/${activeRole}`, {
          method: "POST",
          requireAuth: true,
          body: JSON.stringify({
            message: trimmed,
            history: historyPayload,
          }),
        });

        const assistantMsg: ConversationMessage = {
          id: createMessageId("a"),
          sender: "assistant",
          content: res.data.answer,
          timezone: res.data.timezone,
          dateLabel: res.data.dateLabel,
          highlights: res.data.highlights,
          recommendations: res.data.recommendations,
          limitations: res.data.limitations,
          emptyCatalogMatch:
            activeRole === "buyer" &&
            res.data.recommendations.length === 0 &&
            /recommend|find|template|product|discover|compare/i.test(trimmed),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        const res = await apiFetch<AiRecommendResponse>("/api/ai/recommend", {
          method: "POST",
          body: JSON.stringify({ query: trimmed }),
        });

        const assistantMsg: ConversationMessage = {
          id: createMessageId("a"),
          sender: "assistant",
          content: res.data.summary,
          recommendations: res.data.recommendations,
          emptyCatalogMatch: res.data.recommendations.length === 0,
        };

        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to reach the AI assistant service right now.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(query);
  };

  const roleMeta = activeRole ? ROLE_CONFIG[activeRole] : null;
  const prompts = roleMeta ? roleMeta.prompts : GUEST_PROMPTS;

  const RoleIcon =
    activeRole === "admin" ? Shield : activeRole === "seller" ? Store : Sparkles;

  return (
    <Card className="overflow-hidden border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-stone-50 p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              <RoleIcon className="h-3.5 w-3.5" />
              {roleMeta ? roleMeta.badgeLabel : "AI Product Discovery Assistant"}
            </Badge>
            {!authLoading && !activeRole && (
              <Link
                href="/login"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Sign in for Buyer, Seller, or Admin insights
              </Link>
            )}
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">
            {roleMeta ? roleMeta.title : "Describe your project and get matched assets"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {roleMeta
              ? roleMeta.description
              : "Our backend AI assistant searches real approved marketplace listings to recommend the best templates, UI kits, and code packages for your stack."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                roleMeta
                  ? roleMeta.placeholder
                  : "e.g. Modern dark dashboard UI kit under $40..."
              }
              className="h-11 flex-1 rounded-xl border border-stone-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
            <Button type="submit" loading={loading} size="lg" className="h-11 shrink-0">
              <Wand2 className="h-4 w-4" />
              {activeRole ? "Ask AI" : "Recommend"}
            </Button>
            {messages.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
                className="h-11 shrink-0"
                title="Clear conversation"
              >
                <RotateCcw className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {prompts.map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={loading}
                onClick={() => {
                  void submitQuery(sample);
                }}
                className="rounded-full border border-stone-200 bg-white px-3 py-1 text-left text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">AI Assistant Unavailable</p>
            <p className="mt-0.5 text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {messages.length > 0 && (
        <div className="mt-6 space-y-4 border-t border-stone-200/80 pt-6">
          {messages.map((msg) =>
            msg.sender === "user" ? (
              <div key={msg.id} className="flex justify-end">
                <div className="flex max-w-2xl items-start gap-2.5 rounded-2xl bg-indigo-600 px-4 py-3 text-sm text-white shadow-sm">
                  <UserIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-200" />
                  <p className="leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ) : (
              <div
                key={msg.id}
                className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                      <Bot className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                      {roleMeta ? roleMeta.badgeLabel : "PixelMart AI"}
                    </span>
                  </div>
                  {msg.timezone && msg.dateLabel && (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {msg.dateLabel} • {msg.timezone}
                    </span>
                  )}
                </div>

                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {msg.content}
                </p>

                {msg.highlights && msg.highlights.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {msg.highlights.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          {item.label}
                        </p>
                        <p className="mt-1 text-base font-extrabold text-slate-950">
                          {item.value}
                        </p>
                        {item.note && (
                          <p className="mt-0.5 text-[11px] text-slate-500">{item.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {msg.limitations && msg.limitations.length > 0 && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div className="space-y-1">
                      {msg.limitations.map((limitation) => (
                        <p key={limitation}>{limitation}</p>
                      ))}
                    </div>
                  </div>
                )}

                {msg.recommendations && msg.recommendations.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {msg.recommendations.map(({ product, reason }) => (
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
                        <p className="mt-1 line-clamp-2 flex-1 text-xs text-slate-600">
                          {reason}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                          Inspect Asset <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  msg.emptyCatalogMatch && (
                    <p className="text-xs text-slate-500">
                      No exact approved product matches were found for that prompt. Try broadening your keywords.
                    </p>
                  )
                )}
              </div>
            )
          )}

          {loading && (
            <div className="space-y-3 rounded-2xl border border-indigo-100 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
                <Sparkles className="h-4 w-4 animate-spin" />
                Analyzing verified PixelMart records...
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="h-20 animate-pulse rounded-xl bg-stone-200/70" />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export function AiAssistantPanel() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const activeRole: UserRole | null = isAuthenticated && user ? user.role : null;
  const activeUserKey = isAuthenticated && user ? `${user._id}:${user.role}` : "guest";

  return (
    <AiAssistantPanelInner
      key={activeUserKey}
      activeRole={activeRole}
      authLoading={authLoading}
    />
  );
}
