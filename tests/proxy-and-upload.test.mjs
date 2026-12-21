import assert from "node:assert/strict";
import test from "node:test";
import {
  BROWSER_API_BASE_PATH,
  buildApiRewriteRules,
  buildBrowserApiUrl,
  normalizeOriginUrl,
  resolveBackendProxyOrigin,
} from "../src/lib/api-config.ts";
import {
  ALLOWED_PRODUCT_EXTENSIONS,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
  formatUploadFileSize,
  validateDigitalAssetFile,
} from "../src/lib/upload-validation.ts";
import {
  DEFAULT_ADMIN_ORDERS_PAGE_SIZE,
  MAX_ADMIN_ORDERS_PAGE_SIZE,
  buildAdminOrdersQueryString,
} from "../src/lib/pagination.ts";

test("browser API URL builder resolves same-origin /api paths without direct backend URLs", () => {
  assert.equal(BROWSER_API_BASE_PATH, "/api");
  assert.equal(buildBrowserApiUrl("/api/products"), "/api/products");
  assert.equal(buildBrowserApiUrl("/api/auth/token"), "/api/auth/token");
  assert.equal(buildBrowserApiUrl("/products"), "/api/products");
  assert.equal(buildBrowserApiUrl("orders/123/download/456"), "/api/orders/123/download/456");
  assert.equal(buildBrowserApiUrl(""), "/api");
  assert.throws(
    () => buildBrowserApiUrl("https://backend.example.com/api/products"),
    /relative same-origin \/api paths/
  );
});

test("rewrite configuration maps /api/:path* to configured BACKEND_URL without loops", () => {
  assert.equal(
    normalizeOriginUrl("https://pixelmart-api.vercel.app///"),
    "https://pixelmart-api.vercel.app"
  );
  assert.equal(normalizeOriginUrl("/api"), "");
  assert.equal(normalizeOriginUrl("not-a-url"), "");

  assert.deepEqual(
    buildApiRewriteRules("https://pixelmart-api.vercel.app/", "production"),
    [
      {
        source: "/api/:path*",
        destination: "https://pixelmart-api.vercel.app/api/:path*",
      },
    ]
  );

  // Never falls back to localhost or self-loop in production when BACKEND_URL is unset
  assert.equal(resolveBackendProxyOrigin(undefined, "production"), "");
  assert.deepEqual(buildApiRewriteRules(undefined, "production"), []);

  // Prevents rewrite loop when BACKEND_URL is accidentally a relative path
  assert.deepEqual(buildApiRewriteRules("/api", "production"), []);

  // Local development defaults to http://localhost:5000 when BACKEND_URL is unset
  assert.deepEqual(buildApiRewriteRules(undefined, "development"), [
    {
      source: "/api/:path*",
      destination: "http://localhost:5000/api/:path*",
    },
  ]);
});

test("upload validation enforces 4 MB limit, empty check, and permitted file types", () => {
  assert.equal(MAX_UPLOAD_MB, 4);
  assert.equal(MAX_UPLOAD_BYTES, 4 * 1024 * 1024);
  assert.ok(ALLOWED_PRODUCT_EXTENSIONS.includes(".zip"));
  assert.equal(formatUploadFileSize(4 * 1024 * 1024), "4.00 MB");

  assert.equal(validateDigitalAssetFile(null, { required: false }), null);
  assert.match(
    validateDigitalAssetFile(null, { required: true }) ?? "",
    /select a private digital product file/i
  );

  assert.equal(
    validateDigitalAssetFile({ name: "starter-kit.zip", size: MAX_UPLOAD_BYTES }),
    null
  );

  assert.match(
    validateDigitalAssetFile({ name: "too-large.zip", size: MAX_UPLOAD_BYTES + 1 }) ?? "",
    /exceeds the 4 MB maximum upload size/
  );

  assert.match(
    validateDigitalAssetFile({ name: "empty.zip", size: 0 }) ?? "",
    /empty/i
  );

  assert.match(
    validateDigitalAssetFile({ name: "malware.exe", size: 1024 }) ?? "",
    /Unsupported file type/
  );
});

test("buildAdminOrdersQueryString encodes filters, bounds page/limit, and omits defaults", () => {
  assert.equal(
    buildAdminOrdersQueryString({ search: "", status: "all", page: 1, limit: 10 }),
    `page=1&limit=${DEFAULT_ADMIN_ORDERS_PAGE_SIZE}`
  );
  assert.equal(
    buildAdminOrdersQueryString({
      search: " buyer@example.com ",
      status: "paid",
      page: 2,
      limit: 5,
    }),
    "search=buyer%40example.com&status=paid&page=2&limit=5"
  );
  assert.equal(
    buildAdminOrdersQueryString({ page: -4, limit: 999 }),
    `page=1&limit=${MAX_ADMIN_ORDERS_PAGE_SIZE}`
  );
});
