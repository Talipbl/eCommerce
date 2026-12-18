import type { NextConfig } from "next";

const apiInternalUrl = (
  process.env.API_INTERNAL_URL || "http://localhost:5180"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
  async rewrites() {
    // Production'da Caddy /api/* ve /media/* isteklerini doğrudan API'ye yönlendirir.
    // Geliştirmede aynı origin davranışı (SameSite=Strict cookie dahil) için Next.js proxy'ler.
    if (process.env.NODE_ENV !== "development") {
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${apiInternalUrl}/api/:path*`,
      },
      {
        source: "/media/:path*",
        destination: `${apiInternalUrl}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
