import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductPurchasePanel } from "@/components/catalog/ProductPurchasePanel";
import { getStoreProduct } from "@/lib/api/server-client";
import { siteConfig } from "@/lib/config";
import { formatPrice } from "@/lib/format";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStoreProduct(slug);
  if (!product) {
    return { title: "Ürün bulunamadı" };
  }

  const price = Math.min(...product.variants.map((variant) => variant.price));
  const description =
    product.description?.trim() ||
    `${product.brandName} ${product.name} — ${formatPrice(price)}`;
  const image = product.images[0];

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      type: "website",
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getStoreProduct(slug);
  if (!product) {
    notFound();
  }

  const minPrice = Math.min(...product.variants.map((variant) => variant.price));

  return (
    <article className="space-y-8">
      <nav aria-label="Kategori yolu" className="text-sm text-neutral-600">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:underline">
              Ana sayfa
            </Link>
          </li>
          {product.categoryPath.map((category) => (
            <li key={category.slug} className="flex items-center gap-1">
              <span>/</span>
              <Link
                href={`/urunler?category=${encodeURIComponent(category.slug)}`}
                className="hover:underline"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl bg-neutral-100">
            {product.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                Görsel yok
              </div>
            )}
          </div>
          {product.images.length > 1 ? (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1).map((image) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={image}
                  src={image}
                  alt=""
                  className="aspect-square rounded-lg object-cover"
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <Link
              href={`/urunler?brand=${encodeURIComponent(product.brandSlug)}`}
              className="text-sm font-medium uppercase tracking-wide text-neutral-500 hover:underline"
            >
              {product.brandName}
            </Link>
            <h1 className="text-3xl font-semibold tracking-tight text-neutral-950">
              {product.name}
            </h1>
            <p className="sr-only">{formatPrice(minPrice)}</p>
          </div>

          <ProductPurchasePanel variants={product.variants} />

          {product.description ? (
            <div className="space-y-2 border-t border-neutral-200 pt-5">
              <h2 className="text-sm font-semibold text-neutral-900">Açıklama</h2>
              <p className="whitespace-pre-line text-sm leading-6 text-neutral-700">
                {product.description}
              </p>
            </div>
          ) : null}

          <p className="text-xs text-neutral-500">
            Fiyatlara KDV dahildir. {siteConfig.name}
          </p>
        </div>
      </div>
    </article>
  );
}
