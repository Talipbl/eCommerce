"use client";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="tr">
      <body className="flex min-h-dvh items-center justify-center bg-white px-4 text-neutral-900">
        <div className="max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-semibold">Uygulama hatası</h1>
          <p className="text-sm text-neutral-600">
            Sayfa şu anda gösterilemiyor. Lütfen sayfayı yenileyin.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
          >
            Yeniden dene
          </button>
        </div>
      </body>
    </html>
  );
}
