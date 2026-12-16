"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function SellerProfilePage() {
  return (
    <DashboardShell
      role="seller"
      title="Seller Profile & Storefront"
      subtitle="Update your storefront branding, bio, and contact information."
    >
      <ProfileEditor isSeller />
    </DashboardShell>
  );
}
