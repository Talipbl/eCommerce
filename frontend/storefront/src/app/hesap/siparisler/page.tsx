import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Siparişlerim",
};

export default function OrdersPlaceholderPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">Siparişlerim</h1>
      <p className="text-sm text-neutral-600">
        Sipariş listesi bir sonraki adımda bağlanacak.
      </p>
    </div>
  );
}
