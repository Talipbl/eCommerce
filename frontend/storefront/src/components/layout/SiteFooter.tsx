import Link from "next/link";
import type { StoreCategoryDto } from "@/lib/api/types";
import { siteConfig } from "@/lib/config";

interface SiteFooterProps {
  categories: StoreCategoryDto[];
}

export function SiteFooter({ categories }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-neutral-200 bg-neutral-50 text-sm text-neutral-600">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div className="space-y-2">
          <p className="text-base font-semibold text-neutral-900">
            {siteConfig.name}
          </p>
          <p className="max-w-xs text-neutral-600">
            Havale/EFT ve kapıda ödeme seçenekleriyle doğrudan mağazamızdan
            güvenli alışveriş.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-neutral-900">Kategoriler</p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/urunler" className="hover:text-neutral-950 hover:underline">
                Tüm Ürünler
              </Link>
            </li>
            {categories.slice(0, 6).map((category) => (
              <li key={category.id}>
                <Link
                  href={`/urunler?category=${encodeURIComponent(category.slug)}`}
                  className="hover:text-neutral-950 hover:underline"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-neutral-900">Müşteri</p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/hesap" className="hover:text-neutral-950 hover:underline">
                Hesabım
              </Link>
            </li>
            <li>
              <Link
                href="/hesap/siparisler"
                className="hover:text-neutral-950 hover:underline"
              >
                Siparişlerim
              </Link>
            </li>
            <li>
              <Link href="/sepet" className="hover:text-neutral-950 hover:underline">
                Sepetim
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-neutral-500 sm:px-6 lg:px-8">
          <span>© {year} {siteConfig.name}. Tüm hakları saklıdır.</span>
          <span>Ödeme: Havale/EFT · Kapıda Ödeme</span>
        </div>
      </div>
    </footer>
  );
}
