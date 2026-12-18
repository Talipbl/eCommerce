import createClient from "openapi-fetch";
import { getServerApiBaseUrl } from "../config";
import type { CatalogQuery } from "../catalog";
import type { paths } from "./schema";
import type {
  PagedResultOfStoreProductCard,
  StoreCategoryDto,
  StoreProductDetail,
} from "./types";

/**
 * Sunucu tarafı (SSR) istekleri için tipli OpenAPI client'ı.
 * Her zaman iç ağdaki API adresini (`API_INTERNAL_URL`) kullanır.
 */
export function createServerApiClient() {
  return createClient<paths>({
    baseUrl: getServerApiBaseUrl(),
  });
}

/**
 * Vitrin kategori ağacını sunucuda çeker.
 * API geçici olarak erişilemezse (ör. derleme zamanı veya bakım) boş liste döner.
 */
export async function getStoreCategories(): Promise<StoreCategoryDto[]> {
  try {
    const client = createServerApiClient();
    const { data, error } = await client.GET("/api/v1/store/categories", {
      next: { revalidate: 300 },
    });

    if (error || !data) {
      return [];
    }

    return data;
  } catch {
    return [];
  }
}

export async function searchStoreProducts(
  query: CatalogQuery,
): Promise<PagedResultOfStoreProductCard | null> {
  try {
    const client = createServerApiClient();
    const { data, error } = await client.GET("/api/v1/store/products", {
      params: {
        query: {
          category: query.category,
          brand: query.brand,
          search: query.search,
          minPrice: query.minPrice,
          maxPrice: query.maxPrice,
          inStock: query.inStock,
          sort: query.sort,
          page: query.page,
          size: 24,
        },
      },
      next: { revalidate: 60 },
    });

    if (error || !data) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

export async function getStoreProduct(
  slug: string,
): Promise<StoreProductDetail | null> {
  try {
    const client = createServerApiClient();
    const { data, error, response } = await client.GET(
      "/api/v1/store/products/{slug}",
      {
        params: { path: { slug } },
        next: { revalidate: 60 },
      },
    );

    if (response.status === 404 || error || !data) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}
