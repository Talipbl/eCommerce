import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Giriş yap",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-sm text-neutral-600">Yükleniyor...</p>}>
      <LoginForm />
    </Suspense>
  );
}
