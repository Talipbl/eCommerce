"use client";

import Link from "next/link";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
        Hata
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">
        Beklenmeyen bir sorun oluştu
      </h1>
      <p className="mt-3 text-sm text-neutral-600">
        Sayfa yüklenirken bir hata meydana geldi. Lütfen tekrar deneyin veya ana
        sayfaya dönün.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
        >
          Tekrar dene
        </button>
        <Link
          href="/"
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
        >
          Ana sayfaya dön
        </Link>
      </div>
    </div>
  );
}
