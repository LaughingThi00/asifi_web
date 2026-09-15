import { expect, test } from "@playwright/test";
import { loginAs, waitForHydration } from "./helpers";

test("protects the workspace, establishes an HttpOnly session, and logs out", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$|\/login\?next=\/dashboard$/);
  await waitForHydration(page);

  await page.getByLabel("Email").fill("member@example.com");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Good to see you, Test Member." })).toBeVisible();
  const sessionCookie = (await page.context().cookies()).find(
    (cookie) => cookie.name === "session",
  );
  expect(sessionCookie?.httpOnly).toBe(true);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect((await page.context().cookies()).some((cookie) => cookie.name === "session")).toBe(false);
});

test("creates an account after explicit terms acceptance", async ({ page }) => {
  await page.goto("/signup");
  await waitForHydration(page);
  await page.getByLabel("Name").fill("New Member");
  await page.getByLabel("Email").fill("new-member@example.com");
  await page.getByLabel("Password").fill("password1234");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText("HttpOnly cookie")).toBeVisible();
});

test("supports non-enumerating password recovery and one-time reset UI", async ({ page }) => {
  await page.goto("/forgot-password");
  await waitForHydration(page);
  await page.getByLabel("Email").fill("unknown@example.com");
  await page.getByRole("button", { name: "Send reset instructions" }).click();
  await expect(page.getByRole("status")).toContainText("If an account matches");

  await page.goto("/reset-password");
  await expect(
    page.getByText("This reset link is missing its token.", { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Change password" })).toBeDisabled();

  await page.goto("/reset-password?token=e2e-reset-token");
  await waitForHydration(page);
  await page.getByLabel("New password").fill("new-password");
  await page.getByLabel("Confirm password").fill("new-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByRole("status")).toContainText("Password changed");
  await expect(page.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
});

test("redirects regular users away from admin and admits an admin session", async ({ page }) => {
  await loginAs(page);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/forbidden$/);
  await expect(
    page.getByRole("heading", { name: "The server did not grant access." }),
  ).toBeVisible();

  await page.context().clearCookies();
  await loginAs(page, "admin@example.com");
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Admin dashboard" })).toBeVisible();
  await expect(page.getByText("healthy", { exact: true })).toBeVisible();
});
