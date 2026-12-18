import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">
        Sayfa bulunamadı
      </h1>
      <p className="mt-3 text-sm text-neutral-600">
        Aradığınız sayfa kaldırılmış, adresi değişmiş veya geçici olarak
        kullanılamıyor olabilir.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
        >
          Ana sayfaya dön
        </Link>
        <Link
          href="/urunler"
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
        >
          Ürünlere göz at
        </Link>
      </div>
    </div>
  );
}
