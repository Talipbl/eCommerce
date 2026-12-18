import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Ödeme",
};

export default function CheckoutPage() {
  return (
    <RequireAuth nextPath="/odeme">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Ödeme</h1>
        <CheckoutForm />
      </div>
    </RequireAuth>
  );
}
