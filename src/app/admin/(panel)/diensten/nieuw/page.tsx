import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Nieuwe dienst" };

export default async function NewServicePage() {
  await requireAdmin();
  return (
    <>
      <PageHeader back={{ href: "/admin/diensten", label: "Alle diensten" }} title="Nieuwe dienst" />
      <ServiceForm />
    </>
  );
}
