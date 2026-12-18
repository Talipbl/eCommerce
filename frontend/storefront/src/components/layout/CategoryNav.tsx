"use client";

import Link from "next/link";
import { useState } from "react";
import type { StoreCategoryDto } from "@/lib/api/types";

interface CategoryNavProps {
  categories: StoreCategoryDto[];
}

export function CategoryNav({ categories }: CategoryNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav aria-label="Kategoriler" className="border-t border-neutral-200 bg-neutral-50/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-2 md:hidden">
          <span className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
            Kategoriler
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            className="rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 hover:bg-neutral-100"
          >
            {mobileOpen ? "Kapat" : "Menü"}
          </button>
        </div>

        <ul
          className={`${
            mobileOpen ? "flex" : "hidden"
          } flex-col gap-1 pb-3 md:flex md:flex-row md:flex-wrap md:items-center md:gap-6 md:py-2.5`}
        >
          <li>
            <Link
              href="/urunler"
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-2 py-1.5 text-sm font-medium text-neutral-900 hover:bg-neutral-200/70 md:px-0 md:py-0 md:hover:bg-transparent md:hover:underline"
            >
              Tüm Ürünler
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.id} className="group relative">
              <Link
                href={`/urunler?category=${encodeURIComponent(category.slug)}`}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-2 py-1.5 text-sm text-neutral-700 hover:bg-neutral-200/70 hover:text-neutral-950 md:px-0 md:py-0 md:hover:bg-transparent md:hover:underline"
              >
                {category.name}
              </Link>
              {category.children.length > 0 ? (
                <ul className="pl-4 md:invisible md:absolute md:left-0 md:top-full md:z-30 md:mt-2 md:min-w-48 md:rounded-lg md:border md:border-neutral-200 md:bg-white md:p-2 md:pl-2 md:opacity-0 md:shadow-sm md:transition-opacity md:group-hover:visible md:group-hover:opacity-100">
                  {category.children.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={`/urunler?category=${encodeURIComponent(child.slug)}`}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-md px-2.5 py-1.5 text-sm text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                      >
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
