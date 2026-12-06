import type { Metadata } from "next";
import Link from "next/link";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Nieuwe dienst" };

export default async function NewServicePage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/diensten" className="text-sm font-semibold text-navy hover:text-gold-text">
        ← Alle diensten
      </Link>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">Nieuwe dienst</h1>
      <ServiceForm />
    </>
  );
}
