"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import type { ApiProblem } from "@/lib/api/types";
import { login } from "@/lib/auth/session";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/hesap";
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setProblem(null);

    const result = await login({
      userName: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });

    setPending(false);
    if (!result.ok) {
      setProblem(result.problem);
      return;
    }

    router.replace(nextPath);
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Giriş yap</h1>
      <FormError problem={problem} />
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
      <label className="block space-y-1 text-sm">
        <span>Parola</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:bg-neutral-400"
      >
        {pending ? "Giriş yapılıyor..." : "Giriş yap"}
      </button>
      <div className="flex items-center justify-between text-sm text-neutral-600">
        <p>
          Hesabınız yok mu?{" "}
          <Link href="/kayit" className="font-medium text-neutral-950 underline">
            Kayıt olun
          </Link>
        </p>
        <Link href="/sifremi-unuttum" className="font-medium text-neutral-950 underline">
          Şifremi unuttum
        </Link>
      </div>
    </form>
  );
}
