import type { Metadata } from "next";
import Link from "next/link";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { ProductCard } from "@/components/catalog/ProductCard";
import { getStoreCategories, searchStoreProducts } from "@/lib/api/server-client";
import {
  catalogHref,
  findCategoryName,
  parseCatalogQuery,
} from "@/lib/catalog";
import { siteConfig } from "@/lib/config";

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const query = parseCatalogQuery(await searchParams);
  const categories = await getStoreCategories();
  const categoryName = query.category
    ? findCategoryName(categories, query.category)
    : undefined;
  const title = query.search
    ? `"${query.search}" araması`
    : categoryName ?? "Ürünler";
  const description = `${title} — ${siteConfig.name} vitrininde güncel stok ve fiyatlarla.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = parseCatalogQuery(await searchParams);
  const [categories, result] = await Promise.all([
    getStoreCategories(),
    searchStoreProducts(query),
  ]);
  const categoryName = query.category
    ? findCategoryName(categories, query.category)
    : undefined;
  const heading = query.search
    ? `"${query.search}" için sonuçlar`
    : categoryName ?? "Tüm ürünler";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          {heading}
        </h1>
        {result ? (
          <p className="mt-1 text-sm text-neutral-600">
            {result.totalElements} ürün
          </p>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <CatalogFilters categories={categories} query={query} />

        <div className="space-y-6">
          {!result ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center text-sm text-neutral-600">
              Katalog şu anda yüklenemiyor. Lütfen daha sonra tekrar deneyin.
            </div>
          ) : result.content.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center text-sm text-neutral-600">
              Bu filtrelere uyan ürün bulunamadı.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.content.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {result && result.totalPages && result.totalPages > 1 ? (
            <nav
              aria-label="Sayfalama"
              className="flex items-center justify-between text-sm"
            >
              {query.page > 0 ? (
                <Link
                  href={catalogHref({ ...query, page: query.page - 1 })}
                  className="rounded-lg border border-neutral-300 px-3 py-1.5 hover:bg-neutral-50"
                >
                  Önceki
                </Link>
              ) : (
                <span />
              )}
              <span className="text-neutral-600">
                Sayfa {query.page + 1} / {result.totalPages}
              </span>
              {query.page + 1 < result.totalPages ? (
                <Link
                  href={catalogHref({ ...query, page: query.page + 1 })}
                  className="rounded-lg border border-neutral-300 px-3 py-1.5 hover:bg-neutral-50"
                >
                  Sonraki
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
