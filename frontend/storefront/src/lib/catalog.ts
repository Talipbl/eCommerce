import type { StoreCategoryDto, StoreProductSort } from "@/lib/api/types";

export const STORE_SORTS: { value: StoreProductSort; label: string }[] = [
  { value: "Newest", label: "En yeni" },
  { value: "PriceAscending", label: "Fiyat: düşükten yükseğe" },
  { value: "PriceDescending", label: "Fiyat: yüksekten düşüğe" },
  { value: "Name", label: "İsim" },
];

export interface CatalogQuery {
  category?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  sort: StoreProductSort;
  page: number;
}

function firstValue(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

function parseNumber(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseCatalogQuery(
  searchParams: Record<string, string | string[] | undefined>,
): CatalogQuery {
  const sortValue = firstValue(searchParams.sort);
  const sort = STORE_SORTS.some((item) => item.value === sortValue)
    ? (sortValue as StoreProductSort)
    : "Newest";
  const pageValue = Number(firstValue(searchParams.page) ?? "0");

  return {
    category: firstValue(searchParams.category)?.trim() || undefined,
    brand: firstValue(searchParams.brand)?.trim() || undefined,
    search: firstValue(searchParams.search)?.trim() || undefined,
    minPrice: parseNumber(firstValue(searchParams.minPrice)),
    maxPrice: parseNumber(firstValue(searchParams.maxPrice)),
    inStock: firstValue(searchParams.inStock) === "true",
    sort,
    page: Number.isFinite(pageValue) && pageValue > 0 ? Math.floor(pageValue) : 0,
  };
}

export function catalogHref(query: Partial<CatalogQuery> & { page?: number }): string {
  const params = new URLSearchParams();
  if (query.category) params.set("category", query.category);
  if (query.brand) params.set("brand", query.brand);
  if (query.search) params.set("search", query.search);
  if (query.minPrice !== undefined) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("maxPrice", String(query.maxPrice));
  if (query.inStock) params.set("inStock", "true");
  if (query.sort && query.sort !== "Newest") params.set("sort", query.sort);
  if (query.page && query.page > 0) params.set("page", String(query.page));
  const qs = params.toString();
  return qs ? `/urunler?${qs}` : "/urunler";
}

export function flattenCategories(
  categories: StoreCategoryDto[],
  depth = 0,
): { slug: string; name: string; depth: number }[] {
  return categories.flatMap((category) => [
    { slug: category.slug, name: category.name, depth },
    ...flattenCategories(category.children, depth + 1),
  ]);
}

export function findCategoryName(
  categories: StoreCategoryDto[],
  slug: string,
): string | undefined {
  for (const category of categories) {
    if (category.slug === slug) {
      return category.name;
    }
    const child = findCategoryName(category.children, slug);
    if (child) {
      return child;
    }
  }
  return undefined;
}
