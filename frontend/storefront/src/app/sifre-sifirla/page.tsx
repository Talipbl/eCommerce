import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Yeni parola belirle",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="text-sm text-neutral-600">Yükleniyor...</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
