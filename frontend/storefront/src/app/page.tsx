import Link from "next/link";
import { ProductCard } from "@/components/catalog/ProductCard";
import { getStoreCategories, searchStoreProducts } from "@/lib/api/server-client";
import { siteConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, newest] = await Promise.all([
    getStoreCategories(),
    searchStoreProducts({
      inStock: false,
      sort: "Newest",
      page: 0,
    }),
  ]);

  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-12 sm:px-10 sm:py-16">
        <div className="max-w-2xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
            {siteConfig.name}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
            Güncel stok ve şeffaf fiyatlarla doğrudan mağazamızdan alışveriş yapın.
          </h1>
          <p className="text-base text-neutral-600">
            Tüm ürünler tek katalog ve gerçek zamanlı stokla yönetilir. Havale/EFT
            veya kapıda ödeme ile kolayca sipariş verebilirsiniz.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/urunler"
              className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
            >
              Ürünleri incele
            </Link>
            <Link
              href="/hesap"
              className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100"
            >
              Hesabım
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight text-neutral-950">
            Kategoriler
          </h2>
          <Link
            href="/urunler"
            className="text-sm font-medium text-neutral-700 hover:text-neutral-950 hover:underline"
          >
            Tümünü gör
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/70 px-6 py-10 text-center text-sm text-neutral-600">
            Henüz yayınlanmış kategori bulunmuyor veya katalog servisine
            ulaşılamıyor.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/urunler?category=${encodeURIComponent(category.slug)}`}
                className="group rounded-xl border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-400 hover:bg-neutral-50"
              >
                <p className="text-base font-medium text-neutral-950 group-hover:underline">
                  {category.name}
                </p>
                {category.children.length > 0 ? (
                  <p className="mt-1.5 line-clamp-1 text-xs text-neutral-500">
                    {category.children.map((child) => child.name).join(" · ")}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-neutral-500">
                    Kategorideki ürünleri keşfet
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {newest && newest.content.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight text-neutral-950">
              Yeni ürünler
            </h2>
            <Link
              href="/urunler"
              className="text-sm font-medium text-neutral-700 hover:text-neutral-950 hover:underline"
            >
              Tümünü gör
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {newest.content.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
