"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/lib/auth/session";

const links = [
  { href: "/hesap", label: "Profil" },
  { href: "/hesap/adresler", label: "Adresler" },
  { href: "/hesap/parola", label: "Parola" },
  { href: "/hesap/siparisler", label: "Siparişlerim" },
];

export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace("/");
  }

  return (
    <nav className="flex flex-wrap gap-2">
      {links.map((link) => {
        const active =
          link.href === "/hesap"
            ? pathname === "/hesap"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3 py-1.5 text-sm ${
              active
                ? "bg-neutral-900 text-white"
                : "border border-neutral-200 text-neutral-800 hover:bg-neutral-50"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => void handleLogout()}
        className="rounded-lg border border-neutral-200 px-3 py-1.5 text-sm text-neutral-800 hover:bg-neutral-50"
      >
        Çıkış
      </button>
    </nav>
  );
}
