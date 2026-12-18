"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";

export function RequireAuth({
  children,
  nextPath,
}: {
  children: ReactNode;
  nextPath: string;
}) {
  const router = useRouter();
  const { bootstrapped, isAuthenticated } = useAuth();

  useEffect(() => {
    if (bootstrapped && !isAuthenticated) {
      router.replace(`/giris?next=${encodeURIComponent(nextPath)}`);
    }
  }, [bootstrapped, isAuthenticated, nextPath, router]);

  if (!bootstrapped) {
    return (
      <p className="text-sm text-neutral-600">Oturum kontrol ediliyor...</p>
    );
  }

  if (!isAuthenticated) {
    return (
      <p className="text-sm text-neutral-600">Giriş sayfasına yönlendiriliyorsunuz...</p>
    );
  }

  return children;
}
