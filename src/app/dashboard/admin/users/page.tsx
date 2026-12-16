"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Lock, Unlock, Users, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageLoader,
  Select,
} from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { UserProfile, UserRole } from "@/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<UserProfile | null>(null);

  const loadUsers = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (roleFilter !== "all") qs.set("role", roleFilter);
      const res = await apiFetch<{ success: boolean; data: UserProfile[] }>(
        `/api/admin/users?${qs.toString()}`,
        { requireAuth: true }
      );
      setUsers(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    void Promise.resolve().then(loadUsers);
  }, [loadUsers]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          requireAuth: true,
          body: JSON.stringify({ role }),
        }
      );
      toast.success(res.message);
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to change role.");
    }
  };

  const handleToggleBlock = async (user: UserProfile) => {
    const nextStatus = user.accountStatus === "blocked" ? "active" : "blocked";
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/api/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          requireAuth: true,
          body: JSON.stringify({ accountStatus: nextStatus }),
        }
      );
      toast.success(res.message);
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update status.");
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="User Management"
      subtitle="Manage user roles, inspect accounts, and block or unblock access."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-72"
        />
        <Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-44"
        >
          <option value="all">All Roles</option>
          <option value="buyer">Buyer</option>
          <option value="seller">Seller</option>
          <option value="admin">Admin</option>
        </Select>
      </div>

      {loading ? (
        <PageLoader label="Loading users..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No matching users"
          description="Try clearing the search query or role filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Account Status</th>
                  <th className="px-5 py-3.5">Registration Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-4 font-bold text-slate-950">{u.name}</td>
                    <td className="px-5 py-4 text-slate-600">{u.email}</td>
                    <td className="px-5 py-4">
                      <Select
                        value={u.role}
                        onChange={(e) =>
                          void handleRoleChange(u._id, e.target.value as UserRole)
                        }
                        className="h-8 w-28 text-xs capitalize"
                      >
                        <option value="buyer">buyer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </Select>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={u.accountStatus === "active" ? "emerald" : "rose"}
                        className="capitalize"
                      >
                        {u.accountStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(u)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant={u.accountStatus === "blocked" ? "emerald" : "danger"}
                          size="sm"
                          onClick={() => void handleToggleBlock(u)}
                        >
                          {u.accountStatus === "blocked" ? (
                            <>
                              <Unlock className="h-3.5 w-3.5" />
                              Unblock
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5" />
                              Block
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-bold text-slate-950">User Details</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p>
                <span className="font-semibold">Name:</span> {selected.name}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {selected.email}
              </p>
              <p>
                <span className="font-semibold">Role:</span> {selected.role}
              </p>
              <p>
                <span className="font-semibold">Status:</span> {selected.accountStatus}
              </p>
              <p>
                <span className="font-semibold">Store Name:</span>{" "}
                {selected.storeName || "—"}
              </p>
              <p>
                <span className="font-semibold">Phone:</span> {selected.phone || "—"}
              </p>
              <p>
                <span className="font-semibold">Joined:</span>{" "}
                {formatDate(selected.createdAt)}
              </p>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
