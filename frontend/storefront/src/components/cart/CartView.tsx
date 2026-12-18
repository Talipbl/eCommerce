"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FormError } from "@/components/forms/FormError";
import type { ApiProblem, CartDto } from "@/lib/api/types";
import { fetchCart, removeCartItem, updateCartItem } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

function attributeText(
  attributes: { name: string; value: string }[],
): string | null {
  if (attributes.length === 0) {
    return null;
  }
  return attributes.map((item) => `${item.name}: ${item.value}`).join(" · ");
}

export function CartView({ stockConflict = false }: { stockConflict?: boolean }) {
  const [cart, setCart] = useState<CartDto | null>(null);
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchCart().then((result) => {
      if (!result.ok) {
        setProblem(result.problem);
        setCart(null);
      } else {
        setCart(result.cart);
      }
      setLoading(false);
    });
  }, []);

  async function changeQuantity(variantId: number, quantity: number) {
    setProblem(null);
    const result =
      quantity <= 0
        ? await removeCartItem(variantId)
        : await updateCartItem(variantId, quantity);
    if (!result.ok) {
      setProblem(result.problem);
      return;
    }
    setCart(result.cart);
  }

  if (loading) {
    return <p className="text-sm text-neutral-600">Sepet yükleniyor...</p>;
  }

  if (problem && !cart) {
    return <FormError problem={problem} />;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-neutral-600">Sepetiniz boş.</p>
        <Link
          href="/urunler"
          className="inline-flex rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
        >
          Alışverişe başla
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <FormError problem={problem} />
        {stockConflict ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Sipariş sırasında stok değişti. Sepetinizi kontrol edip tekrar deneyin.
          </p>
        ) : null}
        {cart.hasUnavailableItems ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Sepetinizde yayından kalkmış veya stoğu yetersiz ürünler var. Ödemeye
            geçmeden önce bunları güncelleyin.
          </p>
        ) : null}
        {cart.items.map((item) => (
          <article
            key={item.variantId}
            className="flex gap-4 rounded-xl border border-neutral-200 p-4"
          >
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <Link
                href={`/urun/${encodeURIComponent(item.productSlug)}`}
                className="font-medium text-neutral-950 hover:underline"
              >
                {item.productName}
              </Link>
              {attributeText(item.attributes) ? (
                <p className="text-xs text-neutral-500">
                  {attributeText(item.attributes)}
                </p>
              ) : null}
              {!item.isAvailable ? (
                <p className="text-xs text-red-700">
                  Bu ürün şu anda satın alınamaz. Stok: {item.availableStock}
                </p>
              ) : null}
              <div className="mt-auto flex flex-wrap items-center gap-3">
                <label className="text-sm">
                  Adet
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={item.quantity}
                    onChange={(event) =>
                      void changeQuantity(
                        item.variantId,
                        Number(event.target.value),
                      )
                    }
                    className="ml-2 w-16 rounded border border-neutral-300 px-2 py-1"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void changeQuantity(item.variantId, 0)}
                  className="text-sm text-neutral-600 underline"
                >
                  Kaldır
                </button>
                <span className="ml-auto text-sm font-semibold">
                  {formatPrice(item.lineTotal)}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <aside className="h-fit space-y-4 rounded-xl border border-neutral-200 p-4">
        <p className="flex justify-between text-sm">
          <span>Ara toplam</span>
          <span className="font-semibold">{formatPrice(cart.subtotal)}</span>
        </p>
        <Link
          href="/odeme"
          aria-disabled={cart.hasUnavailableItems}
          className={`block rounded-lg px-4 py-2 text-center text-sm font-medium text-white ${
            cart.hasUnavailableItems
              ? "pointer-events-none bg-neutral-400"
              : "bg-neutral-900 hover:bg-neutral-700"
          }`}
        >
          Ödemeye geç
        </Link>
      </aside>
    </div>
  );
}
