import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { requireAdmin } from "@/lib/admin";
import type { DienstRow } from "@/lib/content";
import { servicePath } from "@/lib/site";

export const metadata: Metadata = { title: "Dienst bewerken" };

export default async function EditServicePage({ params }: PageProps<"/admin/diensten/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("diensten").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const service = data as DienstRow;

  return (
    <>
      <Link href="/admin/diensten" className="text-sm font-semibold text-navy hover:text-gold-text">
        ← Alle diensten
      </Link>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">{service.titel}</h1>
      <p className="mt-2 text-sm text-muted">
        Pagina:{" "}
        <a href={servicePath(service.id)} target="_blank" className="font-semibold text-navy underline underline-offset-4">
          {servicePath(service.id)}
        </a>{" "}
        (het adres verandert niet als u de titel aanpast)
      </p>
      <ServiceForm key={service.id} service={service} />
    </>
  );
}
