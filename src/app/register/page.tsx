"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Image as ImageIcon, Lock, Mail, User, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { authClient } from "@/lib/auth-client";
import { getRoleDashboardPath, sanitizeRedirectPath } from "@/lib/utils";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirectPath(searchParams.get("redirect"));
  const { user, isAuthenticated, isLoading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      router.replace(redirectTarget || getRoleDashboardPath(user.role));
    }
  }, [isLoading, isAuthenticated, user, redirectTarget, router]);

  const validateForm = (): string | null => {
    if (name.trim().length < 2) return "Full name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (!/[A-Z]/.test(password)) {
      return "Password must include at least one uppercase letter.";
    }
    if (!/[a-z]/.test(password)) {
      return "Password must include at least one lowercase letter.";
    }
    if (image.trim() && !/^https?:\/\/.+/i.test(image.trim())) {
      return "Profile photo must be a valid HTTP/HTTPS image link.";
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      toast.error(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: image.trim() || undefined,
      });

      if (result.error) {
        const message = result.error.message || "Registration failed.";
        setErrorMsg(message);
        toast.error(message);
        return;
      }

      const loaded = await refreshUser();
      toast.success("Account created! Welcome to PixelMart.");
      router.push(
        redirectTarget || getRoleDashboardPath(loaded?.role || "buyer")
      );
    } catch {
      setErrorMsg("Unable to complete registration. Please try again.");
      toast.error("Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
      <Card className="p-7 sm:p-9">
        <div className="text-center">
          <Badge variant="indigo">Buyer Account</Badge>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950">
            Create your PixelMart account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            New accounts start as a Buyer. You can apply to become a Seller after signing in.
          </p>
        </div>

        {errorMsg && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                required
                placeholder="Alex Rahman"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Profile Photo URL (Direct Link or imgbb)
            </label>
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="url"
                placeholder="https://i.ibb.co/..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                type="password"
                required
                placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Must contain at least 6 characters, one uppercase letter, and one lowercase letter.
            </p>
          </div>

          <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
            <UserPlus className="h-4 w-4" />
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href={
              redirectTarget
                ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                : "/login"
            }
            className="font-semibold text-indigo-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Loading...</div>}>
        <RegisterFormContent />
      </Suspense>
    </PublicShell>
  );
}
