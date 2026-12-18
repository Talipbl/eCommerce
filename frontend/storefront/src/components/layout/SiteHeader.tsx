import Link from "next/link";
import type { StoreCategoryDto } from "@/lib/api/types";
import { siteConfig } from "@/lib/config";
import { CategoryNav } from "./CategoryNav";
import { HeaderAccountLink } from "./HeaderAccountLink";
import { SearchBar } from "./SearchBar";

interface SiteHeaderProps {
  categories: StoreCategoryDto[];
}

export function SiteHeader({ categories }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-neutral-950 hover:text-neutral-700"
        >
          {siteConfig.name}
        </Link>

        <div className="order-3 w-full md:order-2 md:w-auto md:flex-1 md:px-6">
          <div className="mx-auto flex justify-center">
            <SearchBar />
          </div>
        </div>

        <div className="order-2 flex items-center gap-3 md:order-3">
          <HeaderAccountLink />
          <Link
            href="/sepet"
            className="rounded-lg bg-neutral-900 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
          >
            Sepet
          </Link>
        </div>
      </div>

      <CategoryNav categories={categories} />
    </header>
  );
}
