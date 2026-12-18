import createClient from "openapi-fetch";
import { getServerApiBaseUrl } from "../config";
import type { paths } from "./schema";
import type { StoreCategoryDto } from "./types";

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
