import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/admin/PageHeader";
import { ServiceRowActions } from "@/components/admin/ServiceRowActions";
import { alertError, button, card, td, th, tr } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import type { DienstRow } from "@/lib/content";
import { servicePath } from "@/lib/site";

export const metadata: Metadata = { title: "Diensten" };

export default async function ServicesPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("diensten").select("*").order("volgorde").order("titel");
  if (error) return <p className={alertError}>De diensten konden niet worden geladen. Vernieuw de pagina.</p>;
  const rows = data as DienstRow[];

  return (
    <>
      <PageHeader
        title="Diensten"
        description="In deze volgorde staan ze op de website, in het menu en in de formulieren."
        actions={
          <Link href="/admin/diensten/nieuw" className={button}>
            <Icon name="plus" className="size-4" />
            Nieuwe dienst
          </Link>
        }
      />

      <section style={{ "--i": 1 } as React.CSSProperties} className={`a-rise ${card} overflow-hidden`} aria-label="Alle diensten">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={`${th} w-12`}>#</th>
                  <th scope="col" className={th}>Dienst</th>
                  <th scope="col" className={th}>Status</th>
                  <th scope="col" className={`${th} text-right`}>
                    <span className="sr-only">Acties</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d, i) => (
                  <tr key={d.id} className={tr}>
                    <td className={`${td} pt-5 tabular-nums text-a-muted`}>{String(i + 1).padStart(2, "0")}</td>
                    <td className={td}>
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-[0.625rem] bg-a-bg">
                          <Image src={d.foto_url} alt="" fill sizes="64px" className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/diensten/${d.id}`}
                            className="font-semibold text-a-ink transition-colors hover:text-a-accent"
                          >
                            {d.titel}
                          </Link>
                          <p className="truncate text-a-muted">{servicePath("nl", { slugs: { nl: d.id, en: d.slug_en || d.id } })}</p>
                        </div>
                      </div>
                    </td>
                    <td className={`${td} pt-5 whitespace-nowrap`}>
                      <span className="inline-flex items-center gap-2 text-a-ink">
                        <span
                          aria-hidden="true"
                          className={`size-2 rounded-full ${d.zichtbaar ? "bg-a-success" : "bg-a-border-strong"}`}
                        />
                        {d.zichtbaar ? "Zichtbaar" : "Verborgen"}
                      </span>
                    </td>
                    <td className={`${td} text-right`}>
                      <ServiceRowActions
                        id={d.id}
                        title={d.titel}
                        visible={d.zichtbaar}
                        first={i === 0}
                        last={i === rows.length - 1}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-8 text-sm text-a-muted">Er zijn nog geen diensten.</p>
        )}
      </section>
    </>
  );
}
