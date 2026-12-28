export const catalogProduct = {
  name: "E2E Vitrin Urun",
  slug: "e2e-vitrin-urun",
  categoryName: "E2E Kategori",
  categorySlug: "e2e-kategori",
  brandName: "E2E Marka",
  brandSlug: "e2e-marka",
  sku: "E2E-SKU-1",
  barcode: "E2E-BRK-1",
  price: 150,
  stock: 1000,
} as const;

export const sharedCustomer = {
  email: "e2e-musteri@example.com",
  password: "Musteri-Parola1",
  firstName: "E2E",
  lastName: "Musteri",
} as const;

export function storefrontUrl(): string {
  return (process.env.E2E_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function apiUrl(): string {
  if (process.env.E2E_API_URL?.trim()) {
    return process.env.E2E_API_URL.trim().replace(/\/+$/, "");
  }
  return process.env.CI ? "http://localhost:8080" : "http://localhost:5180";
}

export function adminCredentials(): { userName: string; password: string } {
  const userName =
    process.env.E2E_ADMIN_USERNAME?.trim() ||
    process.env.SEED_ADMIN_USERNAME?.trim() ||
    "";
  const password =
    process.env.E2E_ADMIN_PASSWORD?.trim() ||
    process.env.SEED_ADMIN_PASSWORD?.trim() ||
    "";

  if (!userName || !password) {
    throw new Error(
      "E2E katalog seed için E2E_ADMIN_USERNAME ve E2E_ADMIN_PASSWORD (veya SEED_ADMIN_*) tanımlanmalıdır.",
    );
  }

  return { userName, password };
}

export function uniqueEmail(prefix = "e2e"): string {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  const local = `${prefix}${stamp}${rand}`.slice(0, 18);
  return `${local}@e2e.co`;
}
