import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { LoginForm } from "@/features/auth/components/login-form";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { SignupForm } from "@/features/auth/components/signup-form";

const api = vi.hoisted(() => ({
  clearCsrfToken: vi.fn(),
  post: vi.fn(),
}));

const navigation = vi.hoisted(() => ({
  refresh: vi.fn(),
  replace: vi.fn(),
}));

const documentNavigation = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
}));

vi.mock("@/lib/api/client", () => ({
  clearCsrfToken: api.clearCsrfToken,
  getBrowserApiClient: () => ({ POST: api.post }),
}));

vi.mock("@/lib/navigation/document-navigation", () => ({
  replaceDocument: documentNavigation.replace,
}));

vi.mock("@/features/security/turnstile-field", () => ({
  TurnstileField: () => null,
}));

function apiResult(data: unknown = {}, status = 200) {
  return { data, response: new Response(null, { status }) };
}

beforeEach(() => {
  api.clearCsrfToken.mockReset();
  api.post.mockReset();
  navigation.refresh.mockReset();
  navigation.replace.mockReset();
  documentNavigation.replace.mockReset();
});

describe("authentication forms", () => {
  it("shows accessible login validation before contacting the API", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Enter a valid email address.")).toHaveAttribute(
      "role",
      "alert",
    );
    expect(screen.getByText("Use at least 8 characters.")).toHaveAttribute("role", "alert");
    expect(api.post).not.toHaveBeenCalled();
  });

  it("submits login credentials and follows the validated return path", async () => {
    api.post.mockResolvedValue(apiResult());
    const user = userEvent.setup();
    render(<LoginForm returnTo="/account/billing" />);

    await user.type(screen.getByLabelText(/^Email/), "member@example.com");
    await user.type(screen.getByLabelText(/^Password/), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/auth/login", {
        body: { email: "member@example.com", password: "password123" },
      });
    });
    expect(documentNavigation.replace).toHaveBeenCalledWith("/account/billing");
  });

  it("requires terms acceptance before signup and submits the accepted value", async () => {
    api.post.mockResolvedValue(apiResult({}, 201));
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByLabelText(/^Name/), "Test Member");
    await user.type(screen.getByLabelText(/^Email/), "member@example.com");
    await user.type(screen.getByLabelText(/^Password/), "password1234");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Accept the terms to create an account.")).toHaveAttribute(
      "role",
      "alert",
    );
    expect(api.post).not.toHaveBeenCalled();

    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/auth/signup", {
        body: {
          acceptTerms: true,
          email: "member@example.com",
          name: "Test Member",
          password: "password1234",
        },
      });
    });
    expect(documentNavigation.replace).toHaveBeenCalledWith("/dashboard");
  });

  it("uses a non-enumerating password recovery success message", async () => {
    api.post.mockResolvedValue(apiResult({}, 202));
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText(/^Email/), "unknown@example.com");
    await user.click(screen.getByRole("button", { name: "Send reset instructions" }));

    expect(
      await screen.findByText(
        "If an account matches that email, the server will send reset instructions.",
      ),
    ).toHaveAttribute("role", "status");
  });

  it("disables a reset without a token and completes a valid reset", async () => {
    const { unmount } = render(<ResetPasswordForm />);
    expect(screen.getByRole("button", { name: "Change password" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("missing its token");
    unmount();

    api.post.mockResolvedValue(apiResult());
    render(<ResetPasswordForm token="one-time-token" />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/^New password/), "new-password");
    await user.type(screen.getByLabelText(/^Confirm password/), "new-password");
    await user.click(screen.getByRole("button", { name: "Change password" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Password changed. You can now log in.",
    );
    expect(api.post).toHaveBeenCalledWith("/auth/reset-password", {
      body: { password: "new-password", token: "one-time-token" },
    });
  });

  it("clears client CSRF state after logout", async () => {
    api.post.mockResolvedValue(apiResult(undefined, 204));
    const user = userEvent.setup();
    render(<LogoutButton />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    await waitFor(() => expect(api.clearCsrfToken).toHaveBeenCalledOnce());
    expect(documentNavigation.replace).toHaveBeenCalledWith("/login");
  });
});
