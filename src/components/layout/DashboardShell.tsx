"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BarChart3,
  CheckSquare,
  CreditCard,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  User as UserIcon,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Badge, Button } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";
import { PixelMartLogo } from "./Navbar";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: UserIcon },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/products", label: "My Products", icon: Package },
    { href: "/dashboard/seller/products/add", label: "Add Product", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "Sales", icon: BarChart3 },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: DollarSign },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/seller/profile", label: "Seller Profile", icon: UserIcon },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "User Management", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: CheckSquare },
    { href: "/dashboard/admin/products", label: "Product Management", icon: Package },
    { href: "/dashboard/admin/orders", label: "Order Management", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Payment Management", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Review Management", icon: MessageSquare },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function DashboardShell({ role, title, subtitle, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = ROLE_NAV_ITEMS[role];

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out.");
    router.push("/");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <PixelMartLogo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-stone-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-6 rounded-2xl border border-stone-200 bg-stone-50/70 p-3.5">
          <div className="flex items-center gap-3">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                <UserIcon className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.name || "User"}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <Badge variant="indigo" className="capitalize">
              {role} Account
            </Badge>
          </div>
        </div>

        <nav className="space-y-1" aria-label={`${role} dashboard navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === `/dashboard/${role}`
                ? pathname === item.href
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-700 hover:bg-stone-100 hover:text-slate-950"
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-stone-200 pt-4">
        <Link href="/products" onClick={() => setSidebarOpen(false)}>
          <Button variant="outline" size="sm" className="w-full justify-start">
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <AuthGuard allowedRoles={[role]}>
      <div className="flex min-h-screen bg-[#F5F5F4]">
        <aside className="hidden w-72 shrink-0 border-r border-stone-200 bg-white lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="relative z-10 w-72 max-w-[85vw] border-r border-stone-200 bg-white">
              {SidebarContent}
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-slate-700 lg:hidden"
                aria-label="Open dashboard menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden text-xs text-slate-500 sm:block">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/products" className="hidden sm:block">
                <Button variant="outline" size="sm">
                  Explore Store
                </Button>
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
