import type { Metadata } from "next";
import { AddressBook } from "@/components/account/AddressBook";

export const metadata: Metadata = {
  title: "Adreslerim",
};

export default function AddressesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Adreslerim</h1>
      <AddressBook />
    </div>
  );
}
