import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Card } from "@/components/ui/primitives";

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Badge variant="indigo">Legal</Badge>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

        <Card className="mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-950">1. Data We Collect</h2>
            <p className="mt-2">
              PixelMart collects account registration details (name, email, optional profile
              image), order records, seller storefront metadata, and verified customer reviews
              strictly required to operate the marketplace.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-slate-950">2. Payment Security</h2>
            <p className="mt-2">
              Payments are processed through Stripe. PixelMart never stores raw card numbers or
              sensitive cardholder credentials on platform servers.
            </p>
          </section>
          <section>
            <h2 className="text-base font-bold text-slate-950">3. Protected Digital Downloads</h2>
            <p className="mt-2">
              Digital product source files are stored privately and served only after server-side
              authentication and purchase verification.
            </p>
          </section>
        </Card>
      </div>
    </PublicShell>
  );
}
