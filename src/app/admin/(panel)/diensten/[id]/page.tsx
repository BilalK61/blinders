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
  const slugs = { nl: service.id, en: service.slug_en || service.id };
  const nlPath = servicePath("nl", { slugs });
  const enPath = servicePath("en", { slugs });

  return (
    <>
      <PageHeader
        back={{ href: "/admin/diensten", label: "Alle diensten" }}
        title={service.titel}
        description={
          <>
            Pagina&rsquo;s:{" "}
            <a href={nlPath} target="_blank" className={link}>
              {nlPath}
            </a>{" "}
            en{" "}
            <a href={enPath} target="_blank" className={link}>
              {enPath}
            </a>
          </>
        }
      />
      <ServiceForm key={service.id} service={service} />
    </>
  );
}
