export const DEFAULT_ADMIN_ORDERS_PAGE_SIZE = 10;
export const MAX_ADMIN_ORDERS_PAGE_SIZE = 50;

export interface AdminOrdersQueryParams {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

/**
 * Normalizes page and limit bounds and serializes Admin Orders query parameters.
 */
export function buildAdminOrdersQueryString(
  params: AdminOrdersQueryParams
): string {
  const qs = new URLSearchParams();
  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    qs.set("search", trimmedSearch);
  }
  if (params.status && params.status !== "all") {
    qs.set("status", params.status);
  }

  const safePage =
    typeof params.page === "number" && Number.isFinite(params.page) && params.page >= 1
      ? Math.floor(params.page)
      : 1;
  const rawLimit =
    typeof params.limit === "number" && Number.isFinite(params.limit) && params.limit >= 1
      ? Math.floor(params.limit)
      : DEFAULT_ADMIN_ORDERS_PAGE_SIZE;
  const safeLimit = Math.min(rawLimit, MAX_ADMIN_ORDERS_PAGE_SIZE);

  qs.set("page", String(safePage));
  qs.set("limit", String(safeLimit));
  return qs.toString();
}
