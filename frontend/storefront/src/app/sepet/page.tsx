import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Sepet",
};

interface CartPageProps {
  searchParams: Promise<{ stok?: string }>;
}

export default async function CartPage({ searchParams }: CartPageProps) {
  const params = await searchParams;
  return (
    <RequireAuth nextPath={params.stok === "1" ? "/sepet?stok=1" : "/sepet"}>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Sepet</h1>
        <CartView stockConflict={params.stok === "1"} />
      </div>
    </RequireAuth>
  );
}
