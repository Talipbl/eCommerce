"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FormError } from "@/components/forms/FormError";
import { browserApi } from "@/lib/api/browser-client";
import {
  parseApiProblem,
  type AddressDto,
  type ApiProblem,
  type SaveAddressRequest,
} from "@/lib/api/types";

const emptyForm: SaveAddressRequest = {
  title: "",
  fullName: "",
  phone: "",
  city: "",
  district: "",
  addressLine: "",
  postalCode: null,
};

export function AddressBook() {
  const [addresses, setAddresses] = useState<AddressDto[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<SaveAddressRequest>(emptyForm);
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [pending, setPending] = useState(false);

  async function load() {
    const { data } = await browserApi.GET("/api/v1/customer/addresses");
    setAddresses(data ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  function startEdit(address: AddressDto) {
    setEditingId(address.id);
    setForm({
      title: address.title,
      fullName: address.fullName,
      phone: address.phone,
      city: address.city,
      district: address.district,
      addressLine: address.addressLine,
      postalCode: address.postalCode,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setProblem(null);

    const body: SaveAddressRequest = {
      ...form,
      postalCode: form.postalCode?.trim() ? form.postalCode : null,
    };

    const result = editingId
      ? await browserApi.PUT("/api/v1/customer/addresses/{addressId}", {
          params: { path: { addressId: editingId } },
          body,
        })
      : await browserApi.POST("/api/v1/customer/addresses", { body });

    setPending(false);
    if (result.error || !result.response.ok) {
      setProblem(parseApiProblem(result.error, result.response.status));
      return;
    }

    resetForm();
    await load();
  }

  async function handleDelete(id: number) {
    const { error, response } = await browserApi.DELETE(
      "/api/v1/customer/addresses/{addressId}",
      { params: { path: { addressId: id } } },
    );
    if (error || !response.ok) {
      setProblem(parseApiProblem(error, response.status));
      return;
    }
    await load();
  }

  async function handleDefault(id: number) {
    const { error, response } = await browserApi.POST(
      "/api/v1/customer/addresses/{addressId}/default",
      { params: { path: { addressId: id } } },
    );
    if (error || !response.ok) {
      setProblem(parseApiProblem(error, response.status));
      return;
    }
    await load();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-3">
        {addresses.length === 0 ? (
          <p className="text-sm text-neutral-600">Kayıtlı adresiniz yok.</p>
        ) : (
          addresses.map((address) => (
            <article
              key={address.id}
              className="rounded-xl border border-neutral-200 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-neutral-950">
                    {address.title}
                    {address.isDefault ? " · Varsayılan" : ""}
                  </p>
                  <p className="mt-1 text-sm text-neutral-700">
                    {address.fullName} · {address.phone}
                  </p>
                  <p className="text-sm text-neutral-600">
                    {address.addressLine}, {address.district} / {address.city}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => startEdit(address)}
                  className="rounded-lg border border-neutral-300 px-3 py-1 hover:bg-neutral-50"
                >
                  Düzenle
                </button>
                {!address.isDefault ? (
                  <button
                    type="button"
                    onClick={() => void handleDefault(address.id)}
                    className="rounded-lg border border-neutral-300 px-3 py-1 hover:bg-neutral-50"
                  >
                    Varsayılan yap
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleDelete(address.id)}
                  className="rounded-lg border border-neutral-300 px-3 py-1 hover:bg-neutral-50"
                >
                  Sil
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-neutral-200 p-4">
        <h2 className="text-lg font-semibold">
          {editingId ? "Adresi düzenle" : "Yeni adres"}
        </h2>
        <FormError problem={problem} />
        {(
          [
            ["title", "Başlık"],
            ["fullName", "Ad soyad"],
            ["phone", "Telefon"],
            ["city", "İl"],
            ["district", "İlçe"],
            ["addressLine", "Adres"],
            ["postalCode", "Posta kodu"],
          ] as const
        ).map(([name, label]) => (
          <label key={name} className="block space-y-1 text-sm">
            <span>{label}</span>
            <input
              value={form[name] ?? ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, [name]: event.target.value }))
              }
              required={name !== "postalCode"}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </label>
        ))}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:bg-neutral-400"
          >
            {pending ? "Kaydediliyor..." : "Kaydet"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-neutral-300 px-4 py-2 text-sm"
            >
              Vazgeç
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
