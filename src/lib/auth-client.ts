"use client";

import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { BROWSER_API_BASE_PATH, buildBrowserApiUrl } from "./api-config";

export const API_BASE_URL = BROWSER_API_BASE_PATH;

function resolveAuthClientBaseUrl(): string | undefined {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return undefined;
}

export const authClient = createAuthClient({
  baseURL: resolveAuthClientBaseUrl(),
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

let cachedToken: { value: string; expiresAt: number } | null = null;

export function clearCachedJwt(): void {
  cachedToken = null;
}

export async function getAuthJwtToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  try {
    const response = await fetch(buildBrowserApiUrl("/api/auth/token"), {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      cachedToken = null;
      return null;
    }

    const payload = (await response.json()) as { token?: string };
    if (!payload?.token) {
      cachedToken = null;
      return null;
    }

    // Cache token briefly (5 minutes) to avoid redundant /token calls
    cachedToken = {
      value: payload.token,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    return payload.token;
  } catch {
    cachedToken = null;
    return null;
  }
}
