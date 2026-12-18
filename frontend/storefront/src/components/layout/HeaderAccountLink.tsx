"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";

export function HeaderAccountLink() {
  const { isAuthenticated, profile } = useAuth();

  return (
    <Link
      href={isAuthenticated ? "/hesap" : "/giris"}
      className="rounded-lg border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-400 hover:bg-neutral-50"
    >
      {isAuthenticated ? profile?.firstName || "Hesabım" : "Giriş"}
    </Link>
  );
}
