import { readFileSync } from "node:fs";
import path from "node:path";
import { catalogProduct } from "./env";
import type { SeededCatalog } from "./api-seed";

const catalogFile = path.join(__dirname, "..", ".auth", "catalog.json");

export function readSeededCatalog(): SeededCatalog {
  try {
    return JSON.parse(readFileSync(catalogFile, "utf8")) as SeededCatalog;
  } catch {
    return { name: catalogProduct.name, slug: catalogProduct.slug };
  }
}
