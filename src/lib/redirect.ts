export function getRoleDashboardPath(role?: string): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "seller":
      return "/dashboard/seller";
    case "buyer":
    default:
      return "/dashboard/buyer";
  }
}

export function sanitizeRedirectPath(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return null;
  }
  return trimmed;
}
