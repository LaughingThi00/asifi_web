import { expect, test } from "@playwright/test";
import { loginAs, waitForHydration } from "./helpers";

test("starts a Pay2S checkout and keeps access tied to server payment status", async ({ page }) => {
  await loginAs(page);
  await page.goto("/account/billing");
  await waitForHydration(page);

  await expect(page.getByRole("combobox", { name: "Plan" })).toHaveValue("Pro");
  await page.getByRole("button", { name: "Pay with Pay2S" }).click();

  await expect(page.getByRole("heading", { name: "Bank transfer" })).toBeVisible();
  await expect(page.getByText("E2E-TRANSFER")).toBeVisible();
  await expect(page.getByText("pay2s / pending")).toBeVisible();
  await expect(
    page.getByText("A browser redirect or Paddle event does not confirm payment."),
  ).toBeVisible();
});

test("uploads, replaces, and deletes media through application endpoints", async ({ page }) => {
  await loginAs(page);
  await page.goto("/account/media");
  await waitForHydration(page);

  const fileInput = page.getByLabel("Image or video");
  await fileInput.setInputFiles({
    name: "first.png",
    mimeType: "image/png",
    buffer: Buffer.from("first-image"),
  });
  await page.getByRole("button", { name: "Upload media" }).click();
  await expect(page.getByRole("status")).toHaveText("Media uploaded.");
  await expect(page.getByRole("img", { name: "Uploaded media preview" })).toBeVisible();

  await fileInput.setInputFiles({
    name: "replacement.png",
    mimeType: "image/png",
    buffer: Buffer.from("replacement-image"),
  });
  await page.getByRole("button", { name: "Replace media" }).click();
  await expect(page.getByRole("status")).toHaveText("Media replaced.");

  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Links that use its media ID will stop working.",
  );
  await page.getByRole("button", { name: "Delete media" }).click();
  await expect(page.getByRole("status")).toHaveText("Media deleted.");
  await expect(page.getByLabel("Media preview")).toContainText("Uploaded media will appear here");
});

test("handles the browser PWA install prompt and installed event", async ({ page }) => {
  await page.goto("/");
  await waitForHydration(page);
  const installButton = page.getByRole("button", { name: "Install app" });
  await expect(installButton).toBeVisible();

  await expect
    .poll(async () =>
      page.evaluate(() => {
        type InstallTestWindow = Window & { __installPromptCalls?: number };
        const state = window as InstallTestWindow;
        state.__installPromptCalls ??= 0;
        const event = new Event("beforeinstallprompt", { cancelable: true });
        Object.defineProperties(event, {
          prompt: {
            value: async () => {
              state.__installPromptCalls = (state.__installPromptCalls ?? 0) + 1;
            },
          },
          userChoice: {
            value: Promise.resolve({ outcome: "accepted", platform: "web" }),
          },
        });
        window.dispatchEvent(event);
        return event.defaultPrevented;
      }),
    )
    .toBe(true);

  await installButton.click();
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as Window & { __installPromptCalls?: number }).__installPromptCalls ?? 0,
      ),
    )
    .toBe(1);

  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await expect(installButton).toBeHidden();
});
