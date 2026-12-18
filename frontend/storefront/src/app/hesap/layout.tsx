"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AccountNav } from "@/components/account/AccountNav";
import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <RequireAuth nextPath={pathname || "/hesap"}>
      <div className="space-y-6">
        <AccountNav />
        {children}
      </div>
    </RequireAuth>
  );
}
