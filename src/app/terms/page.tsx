import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Card } from "@/components/ui/primitives";

export default function TermsPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Badge variant="indigo">Legal</Badge>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

        <Card className="mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-950">1. Marketplace Roles</h2>
            <p className="mt-2">
              All new accounts begin as Buyers. Seller privileges require Admin approval of a
              storefront application. Sellers are responsible for the originality and licensing
              of submitted digital assets.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-slate-950">2. Commission &amp; Pricing</h2>
            <p className="mt-2">
              PixelMart deducts a 10% platform commission on verified sales and credits 90% net
              earnings to the Seller&apos;s reporting ledger.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-slate-950">3. Acceptable Use</h2>
            <p className="mt-2">
              Redistributing purchased digital packages publicly, abusing reviews, or attempting
              to bypass authorization checks may result in account suspension by an Admin.
            </p>
          </section>
        </Card>
      </div>
    </PublicShell>
  );
}
