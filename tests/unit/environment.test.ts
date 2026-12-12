import { afterEach, beforeEach, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_APP_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://web.example");
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.example/api/v1");
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "registered-key-fixture");
});

afterEach(() => vi.unstubAllEnvs());

it("requires the production web build to enable Turnstile", async () => {
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_ENABLED", "false");
  await expect(import("@/config/config")).rejects.toThrow(
    "NEXT_PUBLIC_TURNSTILE_ENABLED must be true in production",
  );
});

it("rejects a credential-bearing public API URL without including the credentials in the error", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://user:private-fixture@api.example/api/v1");
  const config = import("@/config/config");
  await expect(config).rejects.toThrow("NEXT_PUBLIC_API_URL");
  await expect(config).rejects.not.toThrow("private-fixture");
});
