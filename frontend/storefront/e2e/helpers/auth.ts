import { expect, type Page } from "@playwright/test";
import { sharedCustomer, uniqueEmail } from "./env";

export async function loginAs(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(email);
  await page.getByLabel("Parola").fill(password);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page).toHaveURL(/\/hesap/);
}

export async function waitForAuthenticated(page: Page): Promise<void> {
  await expect(
    page.getByRole("banner").getByRole("link", { name: sharedCustomer.firstName, exact: true }),
  ).toBeVisible();
}

export async function waitForGuest(page: Page): Promise<void> {
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Giriş", exact: true }),
  ).toBeVisible();
}

export async function registerCustomer(
  page: Page,
  email = uniqueEmail(),
): Promise<{ email: string; password: string }> {
  const password = sharedCustomer.password;
  await page.goto("/kayit");
  await page.getByLabel("Ad", { exact: true }).fill("Ayse");
  await page.getByLabel("Soyad").fill("Yilmaz");
  await page.getByLabel("E-posta").fill(email);
  await page.getByLabel("Parola").fill(password);
  await page.getByRole("button", { name: "Kayıt ol" }).click();
  await expect(page).toHaveURL(/\/hesap/);
  return { email, password };
}
