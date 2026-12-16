"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default function AdminProfilePage() {
  return (
    <DashboardShell
      role="admin"
      title="Admin Profile"
      subtitle="Manage your administrator profile information."
    >
      <ProfileEditor />
    </DashboardShell>
  );
}
