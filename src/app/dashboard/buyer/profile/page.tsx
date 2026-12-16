"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function BuyerProfilePage() {
  return (
    <DashboardShell
      role="buyer"
      title="My Profile"
      subtitle="Update your display name, profile photo, phone, and bio."
    >
      <ProfileEditor />
    </DashboardShell>
  );
}
