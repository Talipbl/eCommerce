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
    // Geliştirmede veya container'a doğrudan :3000'den erişildiğinde Next.js aynı origin'de proxy'ler.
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
