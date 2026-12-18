"use client";

import { useEffect, useState } from "react";
import { FormError } from "@/components/forms/FormError";
import { browserApi } from "@/lib/api/browser-client";
import { parseApiProblem, type ApiProblem, type OrderDto } from "@/lib/api/types";
import { withAuthRetry } from "@/lib/auth/session";
import { formatDateTime, formatPrice } from "@/lib/format";
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/orders";

export function OrderDetail({ orderNumber }: { orderNumber: string }) {
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void withAuthRetry(() =>
      browserApi.GET("/api/v1/customer/orders/{orderNumber}", {
        params: { path: { orderNumber } },
      }),
    ).then((result) => {
      if (!result.response.ok || !result.data) {
        setProblem(parseApiProblem(result.error, result.response.status));
        return;
      }
      setOrder(result.data);
    });
  }, [orderNumber]);

  async function cancelOrder() {
    setPending(true);
    setProblem(null);
    const result = await withAuthRetry(() =>
      browserApi.POST("/api/v1/customer/orders/{orderNumber}/cancel", {
        params: { path: { orderNumber } },
      }),
    );
    setPending(false);
    if (!result.response.ok || !result.data) {
      setProblem(parseApiProblem(result.error, result.response.status));
      return;
    }
    setOrder(result.data);
  }

  if (problem && !order) {
    return <FormError problem={problem} />;
  }

  if (!order) {
    return <p className="text-sm text-neutral-600">Sipariş yükleniyor...</p>;
  }

  return (
    <div className="space-y-6">
      <FormError problem={problem} />
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{order.orderNumber}</h1>
        <p className="mt-1 text-sm text-neutral-600">
          {ORDER_STATUS_LABELS[order.status]} · {formatDateTime(order.placedAt)}
        </p>
      </div>

      {order.bankTransfer ? (
        <section className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
          <h2 className="font-semibold">Havale / EFT bilgileri</h2>
          <p className="mt-2">Banka: {order.bankTransfer.bankName}</p>
          <p>Hesap sahibi: {order.bankTransfer.accountHolder}</p>
          <p>IBAN: {order.bankTransfer.iban}</p>
          <p>Açıklama: {order.bankTransfer.description}</p>
        </section>
      ) : null}

      <section className="space-y-2">
        <h2 className="font-semibold">Ürünler</h2>
        {order.lines.map((line) => (
          <div
            key={line.id}
            className="flex justify-between gap-4 border-b border-neutral-100 py-2 text-sm"
          >
            <span>
              {line.productName}
              {line.variantDescription ? ` · ${line.variantDescription}` : ""} ×{" "}
              {line.quantity}
            </span>
            <span>{formatPrice(line.lineTotal)}</span>
          </div>
        ))}
      </section>

      <section className="space-y-1 text-sm">
        <p>Ara toplam: {formatPrice(order.subtotal)}</p>
        <p>Kargo: {formatPrice(order.shippingFee)}</p>
        <p>Ödeme ücreti: {formatPrice(order.paymentFee)}</p>
        <p className="font-semibold">Toplam: {formatPrice(order.total)}</p>
        <p>Ödeme: {PAYMENT_METHOD_LABELS[order.paymentMethod]}</p>
      </section>

      <section className="text-sm text-neutral-700">
        <h2 className="font-semibold text-neutral-950">Teslimat</h2>
        <p>
          {order.shippingAddress.fullName} · {order.shippingAddress.phone}
        </p>
        <p>
          {order.shippingAddress.addressLine}, {order.shippingAddress.district} /{" "}
          {order.shippingAddress.city}
        </p>
        {order.cargoProvider || order.trackingNumber ? (
          <p className="mt-2">
            Kargo: {order.cargoProvider} {order.trackingNumber}
          </p>
        ) : null}
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Durum geçmişi</h2>
        <ol className="space-y-1 text-sm text-neutral-700">
          {order.history.map((item, index) => (
            <li key={`${item.changedAt}-${index}`}>
              {formatDateTime(item.changedAt)} · {ORDER_STATUS_LABELS[item.status]}
              {item.note ? ` · ${item.note}` : ""}
            </li>
          ))}
        </ol>
      </section>

      {order.canCustomerCancel ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => void cancelOrder()}
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50 disabled:opacity-60"
        >
          {pending ? "İptal ediliyor..." : "Siparişi iptal et"}
        </button>
      ) : null}
    </div>
  );
}
