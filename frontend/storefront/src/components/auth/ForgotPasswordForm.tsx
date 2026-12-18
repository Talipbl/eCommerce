"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import { parseApiProblem, type ApiProblem } from "@/lib/api/types";

export function ForgotPasswordForm() {
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setProblem(null);
    setMessage(null);

    try {
      const response = await fetch("/api/v1/customer/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(form.get("email") ?? "") }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => undefined);
        setProblem(parseApiProblem(body, response.status));
        return;
      }

      const data = (await response.json().catch(() => ({}))) as { message?: string };
      setMessage(
        data.message ??
          "Eğer bu e-posta adresine kayıtlı bir hesap varsa, şifre sıfırlama bağlantısı gönderildi."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Şifremi unuttum</h1>
      <p className="text-sm text-neutral-600">
        Kayıtlı e-posta adresinizi girin; parolanızı sıfırlamanız için bağlantı gönderelim.
      </p>
      <FormError problem={problem} />
      {message && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
        >
          {message}
        </div>
      )}
      <label className="block space-y-1 text-sm">
        <span>E-posta</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:bg-neutral-400"
      >
        {pending ? "Gönderiliyor..." : "Sıfırlama bağlantısı gönder"}
      </button>
      <p className="text-sm text-neutral-600">
        <Link href="/giris" className="font-medium text-neutral-950 underline">
          Giriş sayfasına dön
        </Link>
      </p>
    </form>
  );
}
