import { expect, test } from "@playwright/test";

test("guests confirm 18+ before seeing the catalog", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Bạn đã đủ 18 tuổi?" })).toBeVisible();
  await expect(page.getByRole("search")).toHaveCount(0);
  await page.getByRole("button", { name: "Tôi đủ 18 tuổi và đồng ý" }).click();
  await expect(page.getByRole("search")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Bộ sưu tập" })).toBeVisible();
  await page.getByLabel("Tìm theo từ khóa hoặc mã").fill("ASN-000001");
  await page.getByRole("button", { name: "Tìm", exact: true }).click();
  await expect(page).toHaveURL(/query=ASN-000001/);
});

test("contact prefills the resource code and admin requires a session", async ({ page }) => {
  await page.goto("/contact?resource=ASN-000001");
  await expect(page.getByLabel("Mã tài nguyên")).toHaveValue("ASN-000001");
  await page.goto("/admin/messages");
  await expect(page).toHaveURL(/\/login/);
});
