import Link from "next/link";
import type { StoreProductCard } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: StoreProductCard }) {
  return (
    <Link
      href={`/urun/${encodeURIComponent(product.slug)}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-colors hover:border-neutral-400"
    >
      <div className="relative aspect-square bg-neutral-100">
        {product.imageUrl ? (
          // API görselleri /media altından gelir; Next image optimizer kullanılmaz.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-neutral-500">
            Görsel yok
          </div>
        )}
        {!product.inStock ? (
          <span className="absolute left-2 top-2 rounded bg-neutral-900/80 px-2 py-1 text-xs text-white">
            Tükendi
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs uppercase tracking-wide text-neutral-500">
          {product.brandName}
        </p>
        <h2 className="line-clamp-2 text-sm font-medium text-neutral-950 group-hover:underline">
          {product.name}
        </h2>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-sm font-semibold text-neutral-950">
            {formatPrice(product.minPrice)}
          </span>
          {product.listPrice && product.listPrice > product.minPrice ? (
            <span className="text-xs text-neutral-500 line-through">
              {formatPrice(product.listPrice)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
