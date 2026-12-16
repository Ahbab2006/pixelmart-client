"use client";

import Link from "next/link";
import { useState } from "react";
import { CreditCard, Lock, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { useCart } from "@/context/CartContext";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface CheckoutResponse {
  success: boolean;
  data: {
    orderId: string;
    orderNumber: string;
    sessionId: string;
    checkoutUrl: string;
  };
}

function CheckoutContent() {
  const { items, subtotal, discountAmount, totalAmount, removeItem } = useCart();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const res = await apiFetch<CheckoutResponse>("/api/orders/checkout", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({
          items: items.map((item) => ({ productId: item.productId })),
        }),
      });

      if (res.data.checkoutUrl) {
        window.location.href = res.data.checkoutUrl;
      } else {
        toast.error("Stripe checkout URL was not returned.");
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Unable to initiate Stripe payment right now."
      );
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="indigo">Secure Checkout</Badge>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
          Review Your Order
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Payments are initiated and verified securely on the PixelMart Express server.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your cart is empty"
          description="Explore our marketplace to add templates, UI kits, or code packages before checking out."
          action={
            <Link href="/products">
              <Button variant="primary">Explore Products</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {items.map((item) => (
              <Card key={item.productId} className="flex items-center gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="h-20 w-28 shrink-0 rounded-xl object-cover bg-stone-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="indigo">{item.categoryName}</Badge>
                    <Badge variant="neutral">{item.fileType}</Badge>
                  </div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="mt-1.5 block truncate text-base font-bold text-slate-950 hover:text-indigo-600"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    by {item.sellerName} • {item.fileSizeLabel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-slate-950">
                    {formatCurrency(item.effectivePrice)}
                  </p>
                  {item.effectivePrice < item.regularPrice && (
                    <p className="text-xs text-slate-400 line-through">
                      {formatCurrency(item.regularPrice)}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-5">
            <Card className="sticky top-24 space-y-5 p-6">
              <h2 className="text-lg font-bold text-slate-950">Order Summary</h2>
              <div className="space-y-3 border-y border-stone-200 py-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="font-semibold text-slate-950">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Applicable Discount</span>
                  <span className="font-semibold">-{formatCurrency(discountAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-stone-100 pt-3 text-base font-extrabold text-slate-950">
                  <span>Final Amount</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="lg"
                loading={loading}
                onClick={handleCheckout}
                className="w-full"
              >
                <CreditCard className="h-4 w-4" />
                Pay with Stripe ({formatCurrency(totalAmount)})
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                Instant private download unlocked after verified payment
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <PublicShell>
      <AuthGuard allowedRoles={["buyer"]}>
        <CheckoutContent />
      </AuthGuard>
    </PublicShell>
  );
}
