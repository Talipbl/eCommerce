"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import { parseApiProblem, type ApiProblem } from "@/lib/api/types";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [succeeded, setSucceeded] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      setProblem({ status: 400, title: "Parolalar eşleşmiyor.", fieldErrors: {} });
      return;
    }

    setPending(true);
    setProblem(null);

    try {
      const response = await fetch("/api/v1/customer/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => undefined);
        setProblem(parseApiProblem(body, response.status));
        return;
      }

      setSucceeded(true);
    } finally {
      setPending(false);
    }
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Yeni parola belirle</h1>
        <p className="text-sm text-red-700">
          Geçersiz şifre sıfırlama bağlantısı. Lütfen yeniden şifre sıfırlama talebi oluşturun.
        </p>
        <Link href="/sifremi-unuttum" className="inline-block text-sm font-medium text-neutral-950 underline">
          Şifremi unuttum
        </Link>
      </div>
    );
  }

  if (succeeded) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Parolanız güncellendi</h1>
        <p className="text-sm text-emerald-900">
          Yeni parolanızla hesabınıza giriş yapabilirsiniz.
        </p>
        <Link
          href="/giris"
          className="inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
        >
          Giriş yap
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Yeni parola belirle</h1>
      <FormError problem={problem} />
      <label className="block space-y-1 text-sm">
        <span>Yeni parola</span>
        <input
          name="newPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span>Yeni parola (tekrar)</span>
        <input
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:bg-neutral-400"
      >
        {pending ? "Kaydediliyor..." : "Parolayı güncelle"}
      </button>
    </form>
  );
}
