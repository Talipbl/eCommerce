"use client";

import { useMemo, useState } from "react";
import type { StoreVariantDto } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";

function variantLabel(variant: StoreVariantDto): string {
  if (variant.attributes.length === 0) {
    return "Standart";
  }
  return variant.attributes
    .map((attribute) => `${attribute.name}: ${attribute.value}`)
    .join(" · ");
}

export function ProductPurchasePanel({
  variants,
}: {
  variants: StoreVariantDto[];
}) {
  const firstAvailable = variants.find((variant) => variant.inStock) ?? variants[0];
  const [selectedId, setSelectedId] = useState(firstAvailable?.id ?? 0);
  const selected = useMemo(
    () => variants.find((variant) => variant.id === selectedId) ?? firstAvailable,
    [firstAvailable, selectedId, variants],
  );

  if (!selected) {
    return (
      <p className="text-sm text-neutral-600">Bu ürün şu anda satışta değil.</p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <span className="text-2xl font-semibold text-neutral-950">
          {formatPrice(selected.price)}
        </span>
        {selected.listPrice && selected.listPrice > selected.price ? (
          <span className="text-sm text-neutral-500 line-through">
            {formatPrice(selected.listPrice)}
          </span>
        ) : null}
      </div>

      {variants.length > 1 ? (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-neutral-800">Seçenek</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const active = variant.id === selected.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedId(variant.id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${
                    active
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-500"
                  } ${variant.inStock ? "" : "opacity-60"}`}
                >
                  {variantLabel(variant)}
                  {!variant.inStock ? " · tükendi" : ""}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <p className="text-sm text-neutral-600">{variantLabel(selected)}</p>
      )}

      <p className="text-sm text-neutral-600">
        {selected.inStock ? "Stokta" : "Bu seçenek tükendi"}
      </p>

      <button
        type="button"
        disabled={!selected.inStock}
        className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white enabled:hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-400"
      >
        {selected.inStock ? "Sepete ekle" : "Stokta yok"}
      </button>
    </div>
  );
}
