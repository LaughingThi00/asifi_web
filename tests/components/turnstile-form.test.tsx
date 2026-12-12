import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { config as appConfig } from "@/config/config";
import { LoginForm } from "@/features/auth/components/login-form";

const post = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/client", () => ({
  getBrowserApiClient: () => ({ POST: post }),
}));
vi.mock("@/config/config", async (importOriginal) => {
  const { config } = await importOriginal<{ config: typeof appConfig }>();
  return {
    config: { ...config, security: { turnstileEnabled: true, turnstileSiteKey: "sitekey" } },
  };
});
vi.mock("next/script", () => ({
  default: ({ onReady }: { onReady(): void }) => (
    <button type="button" onClick={onReady}>
      Load challenge
    </button>
  ),
}));

it("resets an attempted challenge and sends a fresh token on retry", async () => {
  const renderWidget = vi.fn<NonNullable<Window["turnstile"]>["render"]>(() => "widget");
  const reset = vi.fn();
  window.turnstile = { render: renderWidget, reset, remove: vi.fn() };
  post.mockRejectedValue(new Error("Invalid credentials"));
  const user = userEvent.setup();
  const { unmount } = render(<LoginForm />);
  try {
    await user.click(screen.getByRole("button", { name: "Load challenge" }));
    const options = renderWidget.mock.calls[0]?.[1];
    expect(options?.action).toBe("login");
    await user.type(screen.getByLabelText(/^Email/), "member@example.com");
    await user.type(screen.getByLabelText(/^Password/), "password123");
    act(() => options?.callback("first-token"));
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
    expect(reset).toHaveBeenCalledWith("widget");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Complete the security check");
    expect(post).toHaveBeenCalledTimes(1);
    act(() => options?.callback("fresh-token"));
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(post).toHaveBeenLastCalledWith("/auth/login", {
      body: {
        email: "member@example.com",
        password: "password123",
        turnstileToken: "fresh-token",
      },
    });
  } finally {
    unmount();
    delete window.turnstile;
  }
});
