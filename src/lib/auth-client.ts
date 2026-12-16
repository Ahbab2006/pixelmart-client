"use client";

import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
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
    const response = await fetch(`${API_BASE_URL}/api/auth/token`, {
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
