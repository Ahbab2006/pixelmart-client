"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { Button } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { getRoleDashboardPath } from "@/lib/utils";

function UnauthorizedContent() {
  const params = useSearchParams();
  const reason = params.get("reason");
  const { user, isAuthenticated, logout } = useAuth();

  const isBlocked = reason === "blocked" || user?.accountStatus === "blocked";

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
        {isBlocked ? "Account Blocked" : "Unauthorized Access"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
        {isBlocked
          ? "Your PixelMart account has been blocked by an administrator. Protected platform features and purchases are disabled until an administrator unblocks your account."
          : "You do not have permission to view this page with your current account role."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="primary">Go to Home</Button>
        </Link>
        {isAuthenticated && user && !isBlocked && (
          <Link href={getRoleDashboardPath(user.role)}>
            <Button variant="outline">Go to My Dashboard</Button>
          </Link>
        )}
        {isBlocked && user && (
          <Button variant="outline" onClick={() => void logout()}>
            Sign Out
          </Button>
        )}
      </div>
    </section>
  );
}

export default function UnauthorizedPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Loading...</div>}>
        <UnauthorizedContent />
      </Suspense>
    </PublicShell>
  );
}
