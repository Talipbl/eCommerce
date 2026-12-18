"use client";

import { useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import { browserApi } from "@/lib/api/browser-client";
import { parseApiProblem, type ApiProblem } from "@/lib/api/types";
import { reloadProfile } from "@/lib/auth/session";
import { useAuth } from "@/components/auth/AuthProvider";

export function ProfileForm() {
  const { profile } = useAuth();
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  if (!profile) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const phone = String(form.get("phone") ?? "").trim();
    setPending(true);
    setProblem(null);
    setSaved(false);

    const { error, response } = await browserApi.PUT("/api/v1/customer/me", {
      body: {
        firstName: String(form.get("firstName") ?? ""),
        lastName: String(form.get("lastName") ?? ""),
        phone: phone.length > 0 ? phone : null,
      },
    });

    setPending(false);
    if (error || !response.ok) {
      setProblem(parseApiProblem(error, response.status));
      return;
    }

    await reloadProfile();
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <FormError problem={problem} />
      {saved ? (
        <p className="text-sm text-green-800">Profil güncellendi.</p>
      ) : null}
      <p className="text-sm text-neutral-600">{profile.email}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span>Ad</span>
          <input
            name="firstName"
            required
            defaultValue={profile.firstName}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Soyad</span>
          <input
            name="lastName"
            required
            defaultValue={profile.lastName}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2"
          />
        </label>
      </div>
      <label className="block space-y-1 text-sm">
        <span>Telefon</span>
        <input
          name="phone"
          defaultValue={profile.phone ?? ""}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:bg-neutral-400"
      >
        {pending ? "Kaydediliyor..." : "Kaydet"}
      </button>
    </form>
  );
}
