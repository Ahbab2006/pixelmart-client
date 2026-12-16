"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { PageLoader } from "@/components/ui/primitives";
import type { UserRole } from "@/types";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { user, isLoading, isAuthenticated, blockedMessage } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (blockedMessage || user?.accountStatus === "blocked") {
      router.replace("/unauthorized?reason=blocked");
      return;
    }

    if (!isAuthenticated || !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [isLoading, isAuthenticated, user, blockedMessage, allowedRoles, router, pathname]);

  if (isLoading) {
    return <PageLoader label="Verifying your session..." />;
  }

  if (!isAuthenticated || !user) {
    return <PageLoader label="Redirecting..." />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <PageLoader label="Checking permissions..." />;
  }

  return <>{children}</>;
}
