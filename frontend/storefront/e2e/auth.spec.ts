import { expect, test } from "@playwright/test";
import { loginAs, registerCustomer } from "./helpers/auth";
import { sharedCustomer, uniqueEmail } from "./helpers/env";

test("kayıt olan kullanıcı hesap sayfasına gider", async ({ page }) => {
  await registerCustomer(page, uniqueEmail("kayit"));
  await expect(page.getByRole("heading", { name: "Profil" })).toBeVisible();
});

test("hatalı giriş mesaj gösterir", async ({ page }) => {
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(sharedCustomer.email);
  await page.getByLabel("Parola").fill("YanlisParola1");
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "E-posta veya parola hatalı." }),
  ).toBeVisible();
});

test("kayıtlı kullanıcı giriş yapıp çıkar", async ({ page }) => {
  const { email, password } = await registerCustomer(page, uniqueEmail("giris"));
  await page.getByRole("button", { name: "Çıkış" }).click();
  await expect(page).toHaveURL("/");
  await loginAs(page, email, password);
  await expect(page.getByRole("heading", { name: "Profil" })).toBeVisible();
});
