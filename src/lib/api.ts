import { buildBrowserApiUrl } from "./api-config";
import { clearCachedJwt, getAuthJwtToken } from "./auth-client";

export function getDefaultHttpErrorMessage(
  status: number,
  fallbackMessage?: string
): string {
  switch (status) {
    case 401:
      return "Authentication required. Please log in again.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "This request conflicts with an existing record.";
    case 413:
      return "Upload exceeds the 4 MB request size limit. Please choose a smaller file.";
    case 503:
      return "Service is temporarily unavailable. Please try again in a moment.";
    default:
      return fallbackMessage || `Request failed with status ${status}`;
  }
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

interface ApiFetchOptions extends RequestInit {
  requireAuth?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
  _retried = false
): Promise<T> {
  const { requireAuth = false, headers: customHeaders, body, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (!(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = await getAuthJwtToken(_retried);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else if (requireAuth) {
    throw new ApiError("Authentication required. Please log in.", 401);
  }

  const response = await fetch(buildBrowserApiUrl(path), {
    ...rest,
    headers,
    body,
    credentials: "include",
  });

  if (response.status === 401 && token && !_retried) {
    clearCachedJwt();
    const freshToken = await getAuthJwtToken(true);
    if (freshToken) {
      return apiFetch<T>(path, options, true);
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? ((await response.json()) as { success?: boolean; message?: string; data?: unknown })
    : null;

  if (!response.ok) {
    if (response.status === 401) {
      clearCachedJwt();
    }
    throw new ApiError(
      data?.message || getDefaultHttpErrorMessage(response.status),
      response.status
    );
  }

  return data as T;
}

export async function downloadPurchasedAsset(
  orderId: string,
  productId: string,
  fallbackFileName: string,
  _retried = false
): Promise<void> {
  const token = await getAuthJwtToken(_retried);
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(
    buildBrowserApiUrl(`/api/orders/${orderId}/download/${productId}`),
    {
      method: "GET",
      headers,
      credentials: "include",
    }
  );

  if (response.status === 401 && token && !_retried) {
    clearCachedJwt();
    const freshToken = await getAuthJwtToken(true);
    if (freshToken) {
      return downloadPurchasedAsset(orderId, productId, fallbackFileName, true);
    }
  }

  if (!response.ok) {
    const errJson = await response.json().catch(() => null);
    throw new ApiError(
      errJson?.message ||
        getDefaultHttpErrorMessage(response.status, "Failed to download digital file."),
      response.status
    );
  }

  const blob = await response.blob();
  const disposition = response.headers.get("content-disposition") || "";
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const fileName = match?.[1] || fallbackFileName || "pixelmart-asset";

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
