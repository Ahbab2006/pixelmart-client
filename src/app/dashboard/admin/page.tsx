"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckSquare,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AiAssistantPanel } from "@/components/marketplace/AiAssistantPanel";
import { Card, EmptyState, PageLoader } from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { AdminDashboardData } from "@/types";

const CHART_COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#0ea5e9", "#ec4899", "#8b5cf6"];

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: AdminDashboardData }>("/api/dashboard/admin", {
      requireAuth: true,
    })
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(err instanceof ApiError ? err.message : "Failed to load admin overview.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      role="admin"
      title="Admin Overview"
      subtitle="Platform-wide analytics, revenue, user growth, and pending approvals."
    >
      {loading ? (
        <PageLoader label="Aggregating platform metrics..." />
      ) : !data ? (
        <EmptyState
          title="Unable to load platform overview"
          description="Check server connectivity and try again."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Users
                </span>
                <Users className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.totalUsers}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.stats.totalBuyers} Buyers • {data.stats.totalSellers} Sellers
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Products &amp; Approvals
                </span>
                <Package className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.totalProducts}
              </p>
              <p className="mt-1 text-xs text-amber-700 font-medium">
                {data.stats.pendingApprovals} products pending •{" "}
                {data.stats.pendingSellerApps} seller apps
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Orders
                </span>
                <ShoppingBag className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-950">
                {data.stats.totalOrders}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.stats.paidOrders} verified paid orders
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Verified Gross Revenue
                </span>
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-emerald-700">
                {formatCurrency(data.stats.verifiedGrossRevenue)}
              </p>
              <p className="mt-1 text-xs text-slate-500">From Stripe-verified payments</p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="p-6 lg:col-span-7">
              <h2 className="text-base font-bold text-slate-950">
                Monthly Sales &amp; Verified Revenue
              </h2>
              <p className="mb-4 text-xs text-slate-500">
                Aggregated from paid orders in MongoDB
              </p>
              {data.monthlyRevenueStats.length === 0 ? (
                <div className="flex h-64 items-center justify-center rounded-xl bg-stone-50 text-sm text-slate-500">
                  No paid order revenue recorded yet.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.monthlyRevenueStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue ($)"
                        stroke="#4f46e5"
                        fill="#e0e7ff"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card className="p-6 lg:col-span-5">
              <h2 className="text-base font-bold text-slate-950">
                Category Distribution
              </h2>
              <p className="mb-4 text-xs text-slate-500">Products grouped by category</p>
              {data.categoryDistribution.length === 0 ? (
                <div className="flex h-64 items-center justify-center rounded-xl bg-stone-50 text-sm text-slate-500">
                  No products created yet.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.categoryDistribution}
                        dataKey="count"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label
                      >
                        {data.categoryDistribution.map((_, index) => (
                          <Cell
                            key={index}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-950">
                  User Registration Growth
                </h2>
                <p className="text-xs text-slate-500">Monthly account signups</p>
              </div>
              <CheckSquare className="h-5 w-5 text-indigo-600" />
            </div>
            {data.userRegistrationStats.length === 0 ? (
              <div className="flex h-56 items-center justify-center rounded-xl bg-stone-50 text-sm text-slate-500">
                No user registrations recorded yet.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.userRegistrationStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="users" name="New Users" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <AiAssistantPanel />
        </div>
      )}
    </DashboardShell>
  );
}
