export const siteConfig = {
  get name(): string {
    return (
      process.env.SITE_NAME?.trim() ||
      process.env.NEXT_PUBLIC_SITE_NAME?.trim() ||
      "ECommerce"
    );
  },
  get url(): string {
    return (
      process.env.SITE_URL?.trim() ||
      process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
      "http://localhost:3000"
    ).replace(/\/+$/, "");
  },
  description: "Tek katalog, güvenli alışveriş — yerel e-ticaret vitrini.",
} as const;

/**
 * Sunucu tarafı (SSR / Route Handler) isteklerinin gideceği iç ağ API kökü.
 * Aynı container yayında `http://127.0.0.1:8080`, yerelde `http://localhost:5180`.
 */
export function getServerApiBaseUrl(): string {
  return (process.env.API_INTERNAL_URL?.trim() || "http://localhost:5180").replace(
    /\/+$/,
    "",
  );
}
