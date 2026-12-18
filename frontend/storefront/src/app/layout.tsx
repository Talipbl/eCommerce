import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getStoreCategories } from "@/lib/api/server-client";
import { siteConfig } from "@/lib/config";
import "./globals.css";

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: siteConfig.name,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    openGraph: {
      type: "website",
      locale: "tr_TR",
      siteName: siteConfig.name,
      title: siteConfig.name,
      description: siteConfig.description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const categories = await getStoreCategories();

  return (
    <html lang="tr">
      <body className="flex min-h-dvh flex-col bg-white text-neutral-900">
        <AuthProvider>
          <SiteHeader categories={categories} />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
          <SiteFooter categories={categories} />
        </AuthProvider>
      </body>
    </html>
  );
}
