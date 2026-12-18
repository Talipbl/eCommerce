import type { StoreCategoryDto } from "@/lib/api/types";
import {
  STORE_SORTS,
  flattenCategories,
  type CatalogQuery,
} from "@/lib/catalog";

export function CatalogFilters({
  categories,
  query,
}: {
  categories: StoreCategoryDto[];
  query: CatalogQuery;
}) {
  const options = flattenCategories(categories);

  return (
    <form
      method="get"
      action="/urunler"
      className="space-y-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4"
    >
      {query.search ? (
        <input type="hidden" name="search" value={query.search} />
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="category" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
          Kategori
        </label>
        <select
          id="category"
          name="category"
          defaultValue={query.category ?? ""}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Tümü</option>
          {options.map((category) => (
            <option key={category.slug} value={category.slug}>
              {`${"— ".repeat(category.depth)}${category.name}`}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="brand" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
          Marka
        </label>
        <input
          id="brand"
          name="brand"
          defaultValue={query.brand ?? ""}
          placeholder="Marka kodu"
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <label htmlFor="minPrice" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
            En az
          </label>
          <input
            id="minPrice"
            name="minPrice"
            type="number"
            min="0"
            step="0.01"
            defaultValue={query.minPrice ?? ""}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="maxPrice" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
            En çok
          </label>
          <input
            id="maxPrice"
            name="maxPrice"
            type="number"
            min="0"
            step="0.01"
            defaultValue={query.maxPrice ?? ""}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="sort" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
          Sıralama
        </label>
        <select
          id="sort"
          name="sort"
          defaultValue={query.sort}
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm"
        >
          {STORE_SORTS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm text-neutral-800">
        <input
          type="checkbox"
          name="inStock"
          value="true"
          defaultChecked={query.inStock}
        />
        Yalnızca stoktakiler
      </label>

      <button
        type="submit"
        className="w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
      >
        Filtrele
      </button>
    </form>
  );
}
