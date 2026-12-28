import { expect, test } from "@playwright/test";
import { readSeededCatalog } from "./helpers/catalog";

test("ürün listesi seed ürününü gösterir", async ({ page }) => {
  const product = readSeededCatalog();
  await page.goto("/urunler");
  await expect(page.getByRole("heading", { name: "Tüm ürünler" })).toBeVisible();
  await expect(page.getByRole("link", { name: product.name })).toBeVisible();
});

test("arama kutusu seed ürününü bulur", async ({ page }) => {
  const product = readSeededCatalog();
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Ürün ara" }).fill(product.name);
  await page.getByRole("button", { name: "Ara" }).click();
  await expect(page).toHaveURL(/\/urunler\?search=/);
  await expect(page.getByRole("link", { name: product.name })).toBeVisible();
});

test("ürün detayı sepete ekle düğmesini gösterir", async ({ page }) => {
  const product = readSeededCatalog();
  await page.goto("/urunler");
  await page.getByRole("link", { name: product.name }).click();
  await expect(page).toHaveURL(new RegExp(`/urun/${product.slug}`));
  await expect(page.getByRole("heading", { name: product.name })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sepete ekle" })).toBeVisible();
});
