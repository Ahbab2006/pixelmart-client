import Link from "next/link";
import { Award, Lock, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="indigo">About PixelMart</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Empowering digital creators and modern product teams
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            PixelMart is a multi-vendor digital asset marketplace built for independent
            designers, engineers, and studios to sell production-ready resources safely.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <Card className="p-6">
            <ShieldCheck className="h-7 w-7 text-indigo-600" />
            <h2 className="mt-4 text-lg font-bold text-slate-950">Admin-Reviewed Catalog</h2>
            <p className="mt-2 text-sm text-slate-600">
              Every digital asset passes through Admin moderation before appearing publicly so
              buyers can trust quality, metadata accuracy, and file formats.
            </p>
          </Card>
          <Card className="p-6">
            <Lock className="h-7 w-7 text-indigo-600" />
            <h2 className="mt-4 text-lg font-bold text-slate-950">Private Asset Vault</h2>
            <p className="mt-2 text-sm text-slate-600">
              Downloadable files are stored privately on the server and streamed exclusively to
              buyers with server-verified Stripe payments.
            </p>
          </Card>
          <Card className="p-6">
            <Award className="h-7 w-7 text-indigo-600" />
            <h2 className="mt-4 text-lg font-bold text-slate-950">90% Creator Share</h2>
            <p className="mt-2 text-sm text-slate-600">
              Sellers retain 90% net earnings on each verified sale while the platform retains a
              transparent 10% commission.
            </p>
          </Card>
          <Card className="p-6">
            <Users className="h-7 w-7 text-indigo-600" />
            <h2 className="mt-4 text-lg font-bold text-slate-950">Role-Based Governance</h2>
            <p className="mt-2 text-sm text-slate-600">
              Strict separation across Buyer, Seller, and Admin roles with server-side JWT
              validation and ownership checks.
            </p>
          </Card>
        </div>

        <div className="mt-12 flex justify-center gap-4">
          <Link href="/products">
            <Button variant="primary" size="lg">
              Explore Products
            </Button>
          </Link>
          <Link href="/become-seller">
            <Button variant="outline" size="lg">
              Become a Seller
            </Button>
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
