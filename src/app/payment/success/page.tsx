"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, XCircle } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Card, PageLoader } from "@/components/ui/primitives";
import { useCart } from "@/context/CartContext";
import { apiFetch, ApiError, downloadPurchasedAsset } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { Order } from "@/types";

function PaymentSuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const orderId = params.get("order_id") || "";
  const { clearCart } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [verifying, setVerifying] = useState(Boolean(sessionId && orderId));
  const [error, setError] = useState<string | null>(
    !sessionId || !orderId
      ? "Missing Stripe session or order verification parameters."
      : null
  );

  useEffect(() => {
    if (!sessionId || !orderId) {
      return;
    }

    let active = true;
    async function verify() {
      try {
        const res = await apiFetch<{ success: boolean; data: Order }>(
          "/api/orders/verify-payment",
          {
            method: "POST",
            requireAuth: true,
            body: JSON.stringify({ sessionId, orderId }),
          }
        );
        if (!active) return;
        setOrder(res.data);
        clearCart();
        toast.success("Payment verified! Your digital downloads are unlocked.");
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiError ? err.message : "Payment verification failed."
        );
      } finally {
        if (active) setVerifying(false);
      }
    }

    void verify();
    return () => {
      active = false;
    };
  }, [sessionId, orderId, clearCart]);

  const handleDownload = async (productId: string, title: string) => {
    if (!order) return;
    try {
      await downloadPurchasedAsset(order._id, productId, title);
      toast.success(`Downloading ${title}...`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Download failed.");
    }
  };

  if (verifying) {
    return <PageLoader label="Verifying payment with Stripe..." />;
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Card className="p-8">
          <XCircle className="mx-auto h-12 w-12 text-rose-600" />
          <h1 className="mt-4 text-2xl font-bold text-slate-950">
            Payment Verification Failed
          </h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/checkout">
              <Button variant="primary">Retry Checkout</Button>
            </Link>
            <Link href="/dashboard/buyer/purchases">
              <Button variant="outline">My Purchases</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Card className="p-8">
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <Badge variant="emerald" className="mt-3">
            Payment Verified
          </Badge>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
            Thank you for your purchase!
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Order <span className="font-semibold text-slate-950">{order.orderNumber}</span> •
            Total Paid:{" "}
            <span className="font-semibold text-slate-950">
              {formatCurrency(order.totalAmount)}
            </span>
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {order.items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="text-sm font-bold text-slate-950">{item.title}</h2>
                <p className="text-xs text-slate-500">
                  {item.fileType} • {item.fileSizeLabel} • Seller: {item.sellerName}
                </p>
              </div>
              <Button
                variant="emerald"
                size="sm"
                onClick={() => void handleDownload(item.productId, item.title)}
              >
                <Download className="h-4 w-4" />
                Download Asset
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/buyer/purchases">
            <Button variant="primary">View My Purchases</Button>
          </Link>
          <Link href="/products">
            <Button variant="outline">Continue Exploring</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PublicShell>
      <AuthGuard>
        <Suspense fallback={<PageLoader label="Loading order verification..." />}>
          <PaymentSuccessContent />
        </Suspense>
      </AuthGuard>
    </PublicShell>
  );
}
