import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  adminCredentials,
  apiUrl,
  catalogProduct,
  sharedCustomer,
  storefrontUrl,
} from "./env";

export interface SeededCatalog {
  name: string;
  slug: string;
}

const catalogFile = path.join(__dirname, "..", ".auth", "catalog.json");

interface JsonRecord {
  [key: string]: unknown;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function apiFetch(
  pathname: string,
  init: RequestInit & { token?: string } = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (init.token) {
    headers.set("Authorization", `Bearer ${init.token}`);
  }

  return fetch(`${apiUrl()}${pathname}`, {
    ...init,
    headers,
    redirect: "follow",
  });
}

async function expectOk(
  response: Response,
  allowed: number[],
  action: string,
): Promise<unknown> {
  const body = await readJson(response);
  if (!allowed.includes(response.status)) {
    throw new Error(
      `${action} başarısız (${response.status}): ${typeof body === "string" ? body : JSON.stringify(body)}`,
    );
  }
  return body;
}

function asRecord(value: unknown, action: string): JsonRecord {
  if (!value || typeof value !== "object") {
    throw new Error(`${action} beklenen JSON nesnesini döndürmedi.`);
  }
  return value as JsonRecord;
}

function readId(value: unknown, action: string): number {
  const id = asRecord(value, action).id;
  if (typeof id !== "number") {
    throw new Error(`${action} yanıtında id yok.`);
  }
  return id;
}

async function waitForApi(): Promise<void> {
  const deadline = Date.now() + 60_000;
  let lastError = "API yanıt vermedi.";

  while (Date.now() < deadline) {
    try {
      const response = await apiFetch("/health/live");
      if (response.ok) {
        return;
      }
      lastError = `API health ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error(`E2E API hazır değil (${apiUrl()}): ${lastError}`);
}

async function adminToken(): Promise<string> {
  const { userName, password } = adminCredentials();
  const response = await apiFetch("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ userName, password }),
  });
  const body = asRecord(await expectOk(response, [200], "Admin girişi"), "Admin girişi");
  if (typeof body.accessToken !== "string" || body.accessToken.length === 0) {
    throw new Error("Admin girişi accessToken döndürmedi.");
  }
  return body.accessToken;
}

async function findCategoryId(token: string): Promise<number | null> {
  const response = await apiFetch("/api/v1/catalog/categories", { token });
  const tree = await expectOk(response, [200], "Kategori listesi");
  if (!Array.isArray(tree)) {
    return null;
  }

  const stack = [...tree];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node || typeof node !== "object") {
      continue;
    }
    const record = node as JsonRecord;
    if (record.slug === catalogProduct.categorySlug && typeof record.id === "number") {
      return record.id;
    }
    if (Array.isArray(record.children)) {
      stack.push(...record.children);
    }
  }
  return null;
}

async function ensureCategory(token: string): Promise<number> {
  const existing = await findCategoryId(token);
  if (existing) {
    return existing;
  }

  const response = await apiFetch("/api/v1/catalog/categories", {
    method: "POST",
    token,
    body: JSON.stringify({
      name: catalogProduct.categoryName,
      slug: catalogProduct.categorySlug,
      parentId: null,
      description: null,
      sortOrder: 0,
      isActive: true,
    }),
  });

  if (response.status === 201) {
    return readId(await readJson(response), "Kategori oluşturma");
  }
  if (response.status === 409) {
    const id = await findCategoryId(token);
    if (id) {
      return id;
    }
  }

  await expectOk(response, [201], "Kategori oluşturma");
  throw new Error("Kategori oluşturulamadı.");
}

async function findBrandId(token: string): Promise<number | null> {
  const response = await apiFetch(
    `/api/v1/catalog/brands?search=${encodeURIComponent(catalogProduct.brandName)}`,
    { token },
  );
  const brands = await expectOk(response, [200], "Marka listesi");
  if (!Array.isArray(brands)) {
    return null;
  }
  const match = brands.find(
    (brand) =>
      brand &&
      typeof brand === "object" &&
      (brand as JsonRecord).slug === catalogProduct.brandSlug &&
      typeof (brand as JsonRecord).id === "number",
  ) as JsonRecord | undefined;
  return match && typeof match.id === "number" ? match.id : null;
}

async function ensureBrand(token: string): Promise<number> {
  const existing = await findBrandId(token);
  if (existing) {
    return existing;
  }

  const response = await apiFetch("/api/v1/catalog/brands", {
    method: "POST",
    token,
    body: JSON.stringify({
      name: catalogProduct.brandName,
      slug: catalogProduct.brandSlug,
      isActive: true,
    }),
  });

  if (response.status === 201) {
    return readId(await readJson(response), "Marka oluşturma");
  }
  if (response.status === 409) {
    const id = await findBrandId(token);
    if (id) {
      return id;
    }
  }

  await expectOk(response, [201], "Marka oluşturma");
  throw new Error("Marka oluşturulamadı.");
}

async function findAdminProductId(token: string): Promise<number | null> {
  const response = await apiFetch(
    `/api/v1/catalog/products?search=${encodeURIComponent(catalogProduct.name)}`,
    { token },
  );
  const page = asRecord(await expectOk(response, [200], "Ürün listesi"), "Ürün listesi");
  const content = page.content;
  if (!Array.isArray(content)) {
    return null;
  }
  const match = content.find(
    (product) =>
      product &&
      typeof product === "object" &&
      (product as JsonRecord).slug === catalogProduct.slug &&
      typeof (product as JsonRecord).id === "number",
  ) as JsonRecord | undefined;
  return match && typeof match.id === "number" ? match.id : null;
}

async function ensurePublishedProduct(token: string): Promise<void> {
  const storeResponse = await apiFetch(`/api/v1/store/products/${catalogProduct.slug}`);
  if (storeResponse.ok) {
    return;
  }

  let productId = await findAdminProductId(token);
  if (!productId) {
    const categoryId = await ensureCategory(token);
    const brandId = await ensureBrand(token);
    const created = await apiFetch("/api/v1/catalog/products", {
      method: "POST",
      token,
      body: JSON.stringify({
        name: catalogProduct.name,
        slug: catalogProduct.slug,
        productCode: "E2E-MODEL",
        brandId,
        categoryId,
        vatRate: 20,
        description: "Playwright vitrin testi ürünü",
        variants: [
          {
            sku: catalogProduct.sku,
            barcode: catalogProduct.barcode,
            price: catalogProduct.price,
            listPrice: null,
            stockQuantity: catalogProduct.stock,
            attributes: [{ name: "Beden", value: "M" }],
          },
        ],
      }),
    });

    if (created.status === 201) {
      productId = readId(await readJson(created), "Ürün oluşturma");
    } else if (created.status === 409) {
      productId = await findAdminProductId(token);
    } else {
      await expectOk(created, [201], "Ürün oluşturma");
    }
  }

  if (!productId) {
    throw new Error("E2E ürünü oluşturulamadı.");
  }

  const published = await apiFetch(`/api/v1/catalog/products/${productId}/publish`, {
    method: "POST",
    token,
  });
  await expectOk(published, [200], "Ürün yayınlama");
}

async function ensureSharedCustomer(): Promise<void> {
  const register = await fetch(`${storefrontUrl()}/api/v1/customer/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: sharedCustomer.email,
      password: sharedCustomer.password,
      firstName: sharedCustomer.firstName,
      lastName: sharedCustomer.lastName,
      phone: null,
    }),
  });

  if (register.status === 201 || register.status === 409) {
    return;
  }

  const body = await readJson(register);
  throw new Error(
    `E2E müşteri kaydı başarısız (${register.status}): ${typeof body === "string" ? body : JSON.stringify(body)}`,
  );
}

export async function seedE2eData(): Promise<SeededCatalog> {
  await waitForApi();
  const token = await adminToken();
  await ensurePublishedProduct(token);
  await ensureSharedCustomer();

  const catalog: SeededCatalog = {
    name: catalogProduct.name,
    slug: catalogProduct.slug,
  };
  await mkdir(path.dirname(catalogFile), { recursive: true });
  await writeFile(catalogFile, JSON.stringify(catalog, null, 2), "utf8");
  return catalog;
}

export function catalogAuthFile(): string {
  return catalogFile;
}
