import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { link } from "@/components/admin/ui";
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
      <PageHeader
        back={{ href: "/admin/diensten", label: "Alle diensten" }}
        title={service.titel}
        description={
          <>
            Pagina:{" "}
            <a href={servicePath(service.id)} target="_blank" className={link}>
              {servicePath(service.id)}
            </a>{" "}
            (het adres verandert niet als u de titel aanpast)
          </>
        }
      />
      <ServiceForm key={service.id} service={service} />
    </>
  );
}
