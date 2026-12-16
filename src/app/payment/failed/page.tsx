import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button, Card } from "@/components/ui/primitives";

export default function PaymentFailedPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Card className="p-8">
          <AlertCircle className="mx-auto h-12 w-12 text-rose-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-950">Payment Failed</h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not verify or complete your Stripe payment. No downloads were unlocked
            and no paid order was finalized.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/checkout">
              <Button variant="primary">Return to Checkout</Button>
            </Link>
            <Link href="/products">
              <Button variant="outline">Explore Products</Button>
            </Link>
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}
