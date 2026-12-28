import { waitForAuthenticated, waitForGuest } from "./helpers/auth";
import { readSeededCatalog } from "./helpers/catalog";
import { expect, test } from "./fixtures";
import { test as guestTest } from "@playwright/test";

guestTest("girişsiz sepete ekle girişe yönlendirir", async ({ page }) => {
  const product = readSeededCatalog();
  await page.goto(`/urun/${product.slug}`);
  await waitForGuest(page);
  await page.getByRole("button", { name: "Sepete ekle" }).click();
  await expect(page).toHaveURL(/\/giris\?next=/);
});

test.describe("sepet ve sipariş", () => {
  test.describe.configure({ mode: "serial" });

  test("girişli kullanıcı sepete ekler ve adedi günceller", async ({ page }) => {
    const product = readSeededCatalog();
    await page.goto(`/urun/${product.slug}`);
    await waitForAuthenticated(page);
    await page.getByRole("button", { name: "Sepete ekle" }).click();
    await expect(page.getByText("Ürün sepete eklendi.")).toBeVisible();

    await page.goto("/sepet");
    await expect(page.getByRole("heading", { name: "Sepet" })).toBeVisible();
    await expect(page.getByRole("link", { name: product.name })).toBeVisible();

    const quantity = page.getByLabel("Adet");
    await quantity.fill("2");
    await quantity.blur();
    await expect(quantity).toHaveValue("2");
  });

  test("adres ekleyip kapıda ödeme ile sipariş verir", async ({ page }) => {
    const product = readSeededCatalog();

    await page.goto("/hesap/adresler");
    await waitForAuthenticated(page);
    await expect(page.getByRole("heading", { name: "Adreslerim" })).toBeVisible();
    if ((await page.getByText("Kayıtlı adresiniz yok.").count()) > 0) {
      await page.getByLabel("Başlık").fill("Ev");
      await page.getByLabel("Ad soyad").fill("E2E Musteri");
      await page.getByLabel("Telefon").fill("05551112233");
      await page.getByLabel("İl", { exact: true }).fill("İstanbul");
      await page.getByLabel("İlçe").fill("Kadıköy");
      await page.getByLabel("Adres", { exact: true }).fill("Moda Cd. No:1");
      await page.getByRole("button", { name: "Kaydet" }).click();
      await expect(page.getByText("Moda Cd. No:1")).toBeVisible();
    }

    await page.goto("/sepet");
    await waitForAuthenticated(page);
    if ((await page.getByText("Sepetiniz boş.").count()) > 0) {
      await page.goto(`/urun/${product.slug}`);
      await waitForAuthenticated(page);
      await page.getByRole("button", { name: "Sepete ekle" }).click();
      await expect(page.getByText("Ürün sepete eklendi.")).toBeVisible();
      await page.goto("/sepet");
    }

    await page.getByRole("link", { name: "Ödemeye geç" }).click();
    await expect(page.getByRole("heading", { name: "Ödeme", exact: true })).toBeVisible();
    await page.getByLabel("Kapıda ödeme").check();
    await page.getByRole("button", { name: "Siparişi onayla" }).click();
    await expect(page).toHaveURL(/\/hesap\/siparisler\//);
    await expect(page.getByText("Ödeme: Kapıda ödeme")).toBeVisible();
    await expect(page.getByText(/Onaylandı ·/)).toBeVisible();
  });
});
