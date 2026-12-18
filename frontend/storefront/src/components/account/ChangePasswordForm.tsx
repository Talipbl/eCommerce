"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import type { ApiProblem } from "@/lib/api/types";
import { changePassword } from "@/lib/auth/session";

export function ChangePasswordForm() {
  const router = useRouter();
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setProblem(null);

    const result = await changePassword({
      currentPassword: String(form.get("currentPassword") ?? ""),
      newPassword: String(form.get("newPassword") ?? ""),
    });

    setPending(false);
    if (!result.ok) {
      setProblem(result.problem);
      return;
    }

    router.replace("/giris");
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <p className="text-sm text-neutral-600">
        Yeni parola en az 12 karakter olmalı; büyük harf, küçük harf ve rakam
        içermelidir. Değişiklikten sonra yeniden giriş yapmanız gerekir.
      </p>
      <FormError problem={problem} />
      <label className="block space-y-1 text-sm">
        <span>Mevcut parola</span>
        <input
          name="currentPassword"
          type="password"
          required
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span>Yeni parola</span>
        <input
          name="newPassword"
          type="password"
          required
          minLength={12}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:bg-neutral-400"
      >
        {pending ? "Kaydediliyor..." : "Parolayı değiştir"}
      </button>
    </form>
  );
}
