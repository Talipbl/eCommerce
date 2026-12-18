"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { browserApi } from "@/lib/api/browser-client";
import type { OrderSummaryDto } from "@/lib/api/types";
import { withAuthRetry } from "@/lib/auth/session";
import { formatDateTime, formatPrice } from "@/lib/format";
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/orders";

export function OrderList() {
  const [orders, setOrders] = useState<OrderSummaryDto[] | null>(null);

  useEffect(() => {
    void withAuthRetry(() =>
      browserApi.GET("/api/v1/customer/orders", {
        params: { query: { page: 0, size: 20 } },
      }),
    ).then((result) => {
      setOrders(result.data?.content ?? []);
    });
  }, []);

  if (!orders) {
    return <p className="text-sm text-neutral-600">Siparişler yükleniyor...</p>;
  }

  if (orders.length === 0) {
    return <p className="text-sm text-neutral-600">Henüz siparişiniz yok.</p>;
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Link
          key={order.orderNumber}
          href={`/hesap/siparisler/${encodeURIComponent(order.orderNumber)}`}
          className="block rounded-xl border border-neutral-200 p-4 hover:border-neutral-400"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-neutral-950">{order.orderNumber}</p>
            <p className="text-sm text-neutral-600">
              {ORDER_STATUS_LABELS[order.status]}
            </p>
          </div>
          <p className="mt-1 text-sm text-neutral-600">
            {formatDateTime(order.placedAt)} · {PAYMENT_METHOD_LABELS[order.paymentMethod]} ·{" "}
            {order.itemCount} ürün
          </p>
          <p className="mt-2 text-sm font-semibold">{formatPrice(order.total)}</p>
        </Link>
      ))}
    </div>
  );
}
