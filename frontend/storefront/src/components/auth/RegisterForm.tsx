"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import type { ApiProblem } from "@/lib/api/types";
import { register } from "@/lib/auth/session";

export function RegisterForm() {
  const router = useRouter();
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setProblem(null);

    const phone = String(form.get("phone") ?? "").trim();
    const result = await register({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      firstName: String(form.get("firstName") ?? ""),
      lastName: String(form.get("lastName") ?? ""),
      phone: phone.length > 0 ? phone : null,
    });

    setPending(false);
    if (!result.ok) {
      setProblem(result.problem);
      return;
    }

    router.replace("/hesap");
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Kayıt ol</h1>
      <p className="text-sm text-neutral-600">
        Parola en az 8 karakter olmalı, harf ve rakam içermelidir.
      </p>
      <FormError problem={problem} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span>Ad</span>
          <input
            name="firstName"
            required
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Soyad</span>
          <input
            name="lastName"
            required
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </label>
      </div>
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
        <span>Telefon</span>
        <input
          name="phone"
          type="tel"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span>Parola</span>
        <input
          name="password"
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
        {pending ? "Kaydediliyor..." : "Kayıt ol"}
      </button>
      <p className="text-sm text-neutral-600">
        Zaten hesabınız var mı?{" "}
        <Link href="/giris" className="font-medium text-neutral-950 underline">
          Giriş yapın
        </Link>
      </p>
    </form>
  );
}
