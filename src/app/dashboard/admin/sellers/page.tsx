"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CheckSquare, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageLoader,
} from "@/components/ui/primitives";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { UserProfile } from "@/types";

export default function AdminSellerApplicationsPage() {
  const [applicants, setApplicants] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<UserProfile | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const loadApplications = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: UserProfile[] }>(
        "/api/admin/seller-applications",
        { requireAuth: true }
      );
      setApplicants(res.data);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadApplications);
  }, [loadApplications]);

  const handleApprove = async (userId: string) => {
    try {
      await apiFetch(`/api/admin/seller-applications/${userId}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({ decision: "approved" }),
      });
      toast.success("Seller application approved! Role upgraded to Seller.");
      await loadApplications();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Approval failed.");
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    if (rejectionReason.trim().length < 5) {
      toast.error("Please provide a clear rejection reason (at least 5 characters).");
      return;
    }
    try {
      await apiFetch(`/api/admin/seller-applications/${rejectTarget._id}`, {
        method: "PATCH",
        requireAuth: true,
        body: JSON.stringify({
          decision: "rejected",
          rejectionReason: rejectionReason.trim(),
        }),
      });
      toast.success("Seller application rejected.");
      setRejectTarget(null);
      setRejectionReason("");
      await loadApplications();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Rejection failed.");
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="Seller Applications"
      subtitle="Review storefront requests and approve or reject Buyer applications."
    >
      {loading ? (
        <PageLoader label="Loading seller applications..." />
      ) : applicants.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title="No seller applications yet"
          description="Submitted Buyer storefront requests will appear here for approval."
        />
      ) : (
        <div className="space-y-4">
          {applicants.map((applicant) => {
            const app = applicant.sellerApplication;
            return (
              <Card key={applicant._id} className="p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-950">
                        {app?.storeName || applicant.name}
                      </h2>
                      <Badge
                        variant={
                          app?.status === "approved"
                            ? "emerald"
                            : app?.status === "pending"
                            ? "amber"
                            : "rose"
                        }
                        className="capitalize"
                      >
                        {app?.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500">
                      Applicant: {applicant.name} ({applicant.email}) • Submitted{" "}
                      {formatDate(app?.submittedAt)}
                    </p>
                    <p className="text-sm text-slate-700">{app?.storeDescription}</p>
                    {(app?.expertise || app?.portfolioUrl) && (
                      <p className="text-xs text-slate-500">
                        {app.expertise && <>Focus: {app.expertise} • </>}
                        {app.portfolioUrl && (
                          <a
                            href={app.portfolioUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:underline"
                          >
                            Portfolio Link
                          </a>
                        )}
                      </p>
                    )}
                    {app?.rejectionReason && (
                      <p className="text-xs font-medium text-rose-700">
                        Rejection reason: {app.rejectionReason}
                      </p>
                    )}
                  </div>

                  {app?.status === "pending" && (
                    <div className="flex shrink-0 gap-2">
                      <Button
                        variant="emerald"
                        size="sm"
                        onClick={() => void handleApprove(applicant._id)}
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setRejectTarget(applicant);
                          setRejectionReason("");
                        }}
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <Card className="w-full max-w-md space-y-4 p-6">
            <h2 className="text-lg font-bold text-slate-950">
              Reject Seller Application
            </h2>
            <p className="text-xs text-slate-600">
              Provide a clear reason for rejecting{" "}
              <span className="font-semibold">
                {rejectTarget.sellerApplication?.storeName}
              </span>
              .
            </p>
            <Input
              placeholder="e.g. Portfolio links or product focus need more detail."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => void handleReject()}>
                Confirm Rejection
              </Button>
            </div>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
