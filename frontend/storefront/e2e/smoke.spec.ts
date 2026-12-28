import { expect, test } from "@playwright/test";

test("ana sayfa açılır", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Ürünleri incele" })).toBeVisible();
});

test("giriş sayfası formu gösterir", async ({ page }) => {
  await page.goto("/giris");
  await expect(page.getByRole("heading", { name: "Giriş yap" })).toBeVisible();
  await expect(page.getByLabel("E-posta")).toBeVisible();
  await expect(page.getByLabel("Parola")).toBeVisible();
});

test("sepet giriş yokken giriş sayfasına yönlendirir", async ({ page }) => {
  await page.goto("/sepet");
  await expect(page).toHaveURL(/\/giris\?next=/);
  await expect(page.getByRole("heading", { name: "Giriş yap" })).toBeVisible();
});
