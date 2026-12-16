import assert from "node:assert/strict";
import test from "node:test";
import { getRoleDashboardPath, sanitizeRedirectPath } from "../src/lib/redirect.ts";

test("sanitizeRedirectPath prevents open redirects and preserves safe internal paths", () => {
  assert.equal(sanitizeRedirectPath("/checkout"), "/checkout");
  assert.equal(
    sanitizeRedirectPath("/products/123?tab=reviews"),
    "/products/123?tab=reviews"
  );
  assert.equal(sanitizeRedirectPath("https://evil.example.com"), null);
  assert.equal(sanitizeRedirectPath("//evil.example.com"), null);
  assert.equal(sanitizeRedirectPath("/\\evil.com"), null);
  assert.equal(sanitizeRedirectPath(""), null);
});

test("role-based dashboard redirect routes buyer, seller, and admin accurately", () => {
  assert.equal(getRoleDashboardPath("buyer"), "/dashboard/buyer");
  assert.equal(getRoleDashboardPath("seller"), "/dashboard/seller");
  assert.equal(getRoleDashboardPath("admin"), "/dashboard/admin");
});
