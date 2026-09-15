import {
  canUse,
  getActionCost,
  getLimit,
  getRemaining,
  type EntitlementSnapshot,
} from "@/features/entitlements/types";
import { ApiClientError, errorMessage, unwrapApiResult } from "@/lib/api/errors";
import { isTrustedBillingUrl, safeInternalPath } from "@/lib/security/urls";
import { describe, expect, it } from "vitest";

describe("safeInternalPath", () => {
  it.each([
    undefined,
    null,
    "",
    "https://example.com",
    "//example.com",
    "/path\\escape",
    "/bad\npath",
  ])("falls back for unsafe input %s", (value) => {
    expect(safeInternalPath(value)).toBe("/dashboard");
  });

  it("keeps a local path and trims surrounding whitespace", () => {
    expect(safeInternalPath("  /account/billing?plan=pro  ")).toBe("/account/billing?plan=pro");
  });
});

describe("billing URL validation", () => {
  it.each(["https://paddle.com/pay", "https://checkout.paddle.com/session"])(
    "accepts Paddle HTTPS URLs",
    (url) => {
      expect(isTrustedBillingUrl(url)).toBe(true);
    },
  );

  it.each([
    "http://checkout.paddle.com/session",
    "https://paddle.com.example.org/session",
    "not-a-url",
  ])("rejects untrusted URLs", (url) => {
    expect(isTrustedBillingUrl(url)).toBe(false);
  });
});

describe("entitlement presentation helpers", () => {
  const snapshot: EntitlementSnapshot = {
    planName: "Pro",
    entitlements: [
      { key: "uploads", enabled: true, limit: 10, used: 4 },
      { key: "over-limit", enabled: true, limit: 2, used: 7 },
      { key: "exports", enabled: false, actionCost: 3 },
    ],
  };

  it("reads server-calculated capabilities without inventing defaults", () => {
    expect(canUse(snapshot, "uploads")).toBe(true);
    expect(canUse(snapshot, "missing")).toBe(false);
    expect(getLimit(snapshot, "uploads")).toBe(10);
    expect(getLimit(snapshot, "missing")).toBeNull();
    expect(getActionCost(snapshot, "exports")).toBe(3);
  });

  it("calculates remaining display quota and never returns a negative number", () => {
    expect(getRemaining(snapshot, "uploads")).toBe(6);
    expect(getRemaining(snapshot, "over-limit")).toBe(0);
    expect(getRemaining(snapshot, "exports")).toBeNull();
  });
});

describe("API result helpers", () => {
  it("returns successful response data", () => {
    const response = new Response(null, { status: 200 });
    expect(unwrapApiResult({ data: { ok: true }, response })).toEqual({ ok: true });
  });

  it("preserves a structured API problem", () => {
    const response = new Response(null, { status: 409 });

    expect(() =>
      unwrapApiResult({
        error: { status: 409, title: "Conflict", detail: "The record changed." },
        response,
      }),
    ).toThrow("The record changed.");

    try {
      unwrapApiResult({
        error: { status: 409, title: "Conflict", detail: "The record changed." },
        response,
      });
    } catch (error) {
      expect(error).toBeInstanceOf(ApiClientError);
      expect(errorMessage(error)).toBe("The record changed.");
    }
  });
});
