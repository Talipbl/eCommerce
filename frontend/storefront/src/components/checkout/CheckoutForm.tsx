"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import { browserApi } from "@/lib/api/browser-client";
import {
  parseApiProblem,
  type AddressDto,
  type ApiProblem,
  type CartDto,
  type CheckoutPreviewDto,
  type PaymentMethod,
} from "@/lib/api/types";
import { withAuthRetry } from "@/lib/auth/session";
import { fetchCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { PAYMENT_METHOD_LABELS } from "@/lib/orders";

const METHODS: PaymentMethod[] = ["BankTransfer", "CashOnDelivery"];

export function CheckoutForm() {
  const router = useRouter();
  const [cart, setCart] = useState<CartDto | null>(null);
  const [addresses, setAddresses] = useState<AddressDto[]>([]);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("BankTransfer");
  const [preview, setPreview] = useState<CheckoutPreviewDto | null>(null);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void Promise.all([
      fetchCart(),
      withAuthRetry(() => browserApi.GET("/api/v1/customer/addresses")),
    ]).then(([cartResult, addressResult]) => {
      if (!cartResult.ok) {
        setProblem(cartResult.problem);
        setCart(null);
      } else {
        setCart(cartResult.cart);
      }
      const list = addressResult.data ?? [];
      setAddresses(list);
      const preferred = list.find((item) => item.isDefault) ?? list[0];
      setAddressId(preferred?.id ?? null);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    void withAuthRetry(() =>
      browserApi.GET("/api/v1/customer/checkout/preview", {
        params: { query: { paymentMethod } },
      }),
    ).then((result) => {
      if (result.response.ok && result.data) {
        setPreview(result.data);
        setProblem(null);
      } else {
        setPreview(null);
        setProblem(parseApiProblem(result.error, result.response.status));
      }
    });
  }, [paymentMethod]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!addressId) {
      return;
    }

    setPending(true);
    setProblem(null);
    const result = await withAuthRetry(() =>
      browserApi.POST("/api/v1/customer/orders", {
        body: {
          addressId,
          paymentMethod,
          note: note.trim() ? note.trim() : null,
        },
      }),
    );
    setPending(false);

    if (result.response.status === 409) {
      router.push("/sepet?stok=1");
      return;
    }

    if (!result.response.ok || !result.data) {
      setProblem(parseApiProblem(result.error, result.response.status));
      return;
    }

    router.push(`/hesap/siparisler/${encodeURIComponent(result.data.orderNumber)}`);
  }

  if (loading) {
    return <p className="text-sm text-neutral-600">Ödeme bilgileri yükleniyor...</p>;
  }

  if (problem && !cart) {
    return <FormError problem={problem} />;
  }

  if (!cart) {
    return <p className="text-sm text-neutral-600">Ödeme bilgileri yüklenemedi.</p>;
  }

  if (cart.items.length === 0) {
    return (
      <p className="text-sm text-neutral-600">
        Sepetiniz boş.{" "}
        <Link href="/urunler" className="underline">
          Ürünlere dönün
        </Link>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <div className="space-y-6">
        <FormError problem={problem} />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Teslimat adresi</h2>
          {addresses.length === 0 ? (
            <p className="text-sm text-neutral-600">
              Önce bir adres ekleyin.{" "}
              <Link href="/hesap/adresler" className="underline">
                Adreslerim
              </Link>
            </p>
          ) : (
            addresses.map((address) => (
              <label
                key={address.id}
                className="flex cursor-pointer gap-3 rounded-xl border border-neutral-200 p-3"
              >
                <input
                  type="radio"
                  name="addressId"
                  checked={addressId === address.id}
                  onChange={() => setAddressId(address.id)}
                />
                <span className="text-sm">
                  <span className="font-medium">{address.title}</span>
                  <span className="mt-1 block text-neutral-600">
                    {address.fullName} · {address.addressLine}, {address.district} /{" "}
                    {address.city}
                  </span>
                </span>
              </label>
            ))
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Ödeme yöntemi</h2>
          {METHODS.map((method) => (
            <label
              key={method}
              className="flex cursor-pointer gap-3 rounded-xl border border-neutral-200 p-3"
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === method}
                onChange={() => setPaymentMethod(method)}
              />
              <span className="text-sm">{PAYMENT_METHOD_LABELS[method]}</span>
            </label>
          ))}
        </section>

        <label className="block space-y-1 text-sm">
          <span>Sipariş notu</span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </label>
      </div>

      <aside className="h-fit space-y-3 rounded-xl border border-neutral-200 p-4 text-sm">
        {preview ? (
          <>
            <p className="flex justify-between">
              <span>Ara toplam</span>
              <span>{formatPrice(preview.subtotal)}</span>
            </p>
            <p className="flex justify-between">
              <span>Kargo</span>
              <span>{formatPrice(preview.shippingFee)}</span>
            </p>
            <p className="flex justify-between">
              <span>Ödeme ücreti</span>
              <span>{formatPrice(preview.paymentFee)}</span>
            </p>
            <p className="flex justify-between font-semibold">
              <span>Toplam</span>
              <span>{formatPrice(preview.total)}</span>
            </p>
          </>
        ) : (
          <p className="text-neutral-600">Tutar hesaplanıyor...</p>
        )}
        <button
          type="submit"
          disabled={pending || !addressId || cart.hasUnavailableItems}
          className="w-full rounded-lg bg-neutral-900 px-4 py-2 font-medium text-white disabled:bg-neutral-400"
        >
          {pending ? "Sipariş oluşturuluyor..." : "Siparişi onayla"}
        </button>
      </aside>
    </form>
  );
}
