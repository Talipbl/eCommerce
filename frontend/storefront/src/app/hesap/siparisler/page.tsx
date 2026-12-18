import type { Metadata } from "next";
import { OrderList } from "@/components/orders/OrderList";

export const metadata: Metadata = {
  title: "Siparişlerim",
};

export default function OrdersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Siparişlerim</h1>
      <OrderList />
    </div>
  );
}
