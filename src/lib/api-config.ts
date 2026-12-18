export const BROWSER_API_BASE_PATH = "/api";

export interface NextRewriteRule {
  source: string;
  destination: string;
}

/**
 * Validates and normalizes an HTTP(S) origin URL (without trailing slash or path).
 */
export function normalizeOriginUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return "";
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return parsed.origin;
  } catch {
    return "";
  }
}

/**
 * Resolves the server-side Express backend origin for Next.js API rewrites.
 * Never embeds a hardcoded production URL and only falls back to localhost outside production.
 */
export function resolveBackendProxyOrigin(
  rawBackendUrl?: string,
  nodeEnv: string = "development"
): string {
  const normalized = normalizeOriginUrl(rawBackendUrl);
  if (normalized) {
    return normalized;
  }

  if (nodeEnv !== "production") {
    return "http://localhost:5000";
  }

  return "";
}

/**
 * Builds Next.js `/api/:path*` rewrite rules targeting the external Express backend.
 */
export function buildApiRewriteRules(
  rawBackendUrl?: string,
  nodeEnv: string = "development"
): NextRewriteRule[] {
  const backendOrigin = resolveBackendProxyOrigin(rawBackendUrl, nodeEnv);
  if (!backendOrigin) {
    return [];
  }

  return [
    {
      source: "/api/:path*",
      destination: `${backendOrigin}/api/:path*`,
    },
  ];
}

/**
 * Resolves browser API requests to the same-origin `/api` proxy prefix without double-prefixing.
 */
export function buildBrowserApiUrl(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) {
    return BROWSER_API_BASE_PATH;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    throw new Error("Browser API requests must use relative same-origin /api paths.");
  }

  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  if (
    normalizedPath === BROWSER_API_BASE_PATH ||
    normalizedPath.startsWith(`${BROWSER_API_BASE_PATH}/`)
  ) {
    return normalizedPath;
  }

  return `${BROWSER_API_BASE_PATH}${normalizedPath}`;
}
