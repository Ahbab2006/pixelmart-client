"use client";

import Link from "next/link";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Ban } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button, Card } from "@/components/ui/primitives";
import { apiFetch } from "@/lib/api";

function CancelledContent() {
  const params = useSearchParams();
  const orderId = params.get("order_id");

  useEffect(() => {
    if (!orderId) return;
    void apiFetch("/api/orders/cancel", {
      method: "POST",
      requireAuth: true,
      body: JSON.stringify({ orderId }),
    }).catch(() => {});
  }, [orderId]);

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <Card className="p-8">
        <Ban className="mx-auto h-12 w-12 text-amber-600" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-950">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          You cancelled the Stripe checkout session. Your items remain in your cart if you
          want to try again.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/checkout">
            <Button variant="primary">Back to Checkout</Button>
          </Link>
          <Link href="/products">
            <Button variant="outline">Browse Marketplace</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading...</div>}>
        <CancelledContent />
      </Suspense>
    </PublicShell>
  );
}
