import { test as base, expect } from "@playwright/test";
import { sharedCustomer } from "./helpers/env";

export const test = base.extend({
  page: async ({ page }, use) => {
    const response = await page.request.post("/api/v1/customer/auth/login", {
      data: {
        userName: sharedCustomer.email,
        password: sharedCustomer.password,
      },
    });
    expect(response.ok(), `E2E müşteri girişi başarısız (${response.status()})`).toBeTruthy();
    await use(page);
  },
});

export { expect };
