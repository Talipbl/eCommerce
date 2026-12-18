import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";

export const metadata: Metadata = {
  title: "Parola değiştir",
};

export default function ChangePasswordPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Parola değiştir</h1>
      <ChangePasswordForm />
    </div>
  );
}
