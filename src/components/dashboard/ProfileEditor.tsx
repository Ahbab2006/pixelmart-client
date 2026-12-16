"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ExternalLink, Save, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, Card, Input, Textarea } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";

export function ProfileEditor({ isSeller = false }: { isSeller?: boolean }) {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [storeName, setStoreName] = useState(user?.storeName || "");
  const [storeDescription, setStoreDescription] = useState(
    user?.storeDescription || ""
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({
          name,
          image,
          phone,
          bio,
          ...(isSeller ? { storeName, storeDescription } : {}),
        }),
      });
      await refreshUser();
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
          <div className="flex items-center gap-4">
            {image || user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image || user.image}
                alt={user.name}
                className="h-16 w-16 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <UserIcon className="h-8 w-8" />
              </div>
            )}
            <div>
              <h2 className="text-lg font-bold text-slate-950">{user.name}</h2>
              <p className="text-sm text-slate-500">{user.email}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <Badge variant="indigo" className="capitalize">
                  Role: {user.role}
                </Badge>
                <Badge
                  variant={user.accountStatus === "active" ? "emerald" : "rose"}
                  className="capitalize"
                >
                  Status: {user.accountStatus}
                </Badge>
              </div>
            </div>
          </div>

          {isSeller && (
            <Link href={`/creators/${user._id}`}>
              <Button variant="outline" size="sm">
                Public Storefront
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Display Name
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Email (Read-Only)
              </label>
              <Input value={user.email} disabled />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Profile Image URL
              </label>
              <Input
                type="url"
                placeholder="https://..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Phone
              </label>
              <Input
                placeholder="+880..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Bio
            </label>
            <Textarea
              placeholder="Tell others a little about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          {isSeller && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Public Store Name
                </label>
                <Input
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Store Description
                </label>
                <Textarea
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                />
              </div>
            </>
          )}

          <p className="text-xs text-slate-500">
            Account role and status are managed by platform rules and cannot be edited directly.
          </p>

          <Button type="submit" variant="primary" loading={saving}>
            <Save className="h-4 w-4" />
            Save Profile Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
