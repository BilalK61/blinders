import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ServiceRowActions } from "@/components/admin/ServiceRowActions";
import { button, card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import type { DienstRow } from "@/lib/content";

export const metadata: Metadata = { title: "Diensten" };

export default async function ServicesPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("diensten").select("*").order("volgorde").order("titel");
  if (error) return <p className="text-error">De diensten konden niet worden geladen. Vernieuw de pagina.</p>;
  const rows = data as DienstRow[];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Diensten</h1>
          <p className="mt-2 text-muted">In deze volgorde staan ze op de website en in de formulieren.</p>
        </div>
        <Link href="/admin/diensten/nieuw" className={button}>
          Nieuwe dienst
        </Link>
      </div>

      {rows.length ? (
        <ol className={`${card} mt-8 divide-y divide-line`}>
          {rows.map((d, i) => (
            <li key={d.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:p-5">
              <span className="w-6 text-sm font-semibold tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-sm bg-mist">
                <Image src={d.foto_url} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/diensten/${d.id}`}
                  className="font-display text-lg font-bold hover:text-gold-text hover:underline hover:underline-offset-4"
                >
                  {d.titel}
                </Link>
                {!d.zichtbaar && (
                  <span className="ml-3 rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-muted">
                    Verborgen
                  </span>
                )}
                <p className="truncate text-sm text-muted">{d.tekst}</p>
              </div>
              <ServiceRowActions id={d.id} title={d.titel} visible={d.zichtbaar} first={i === 0} last={i === rows.length - 1} />
            </li>
          ))}
        </ol>
      ) : (
        <p className={`${card} mt-8 p-6 text-muted`}>Er zijn nog geen diensten.</p>
      )}
    </>
  );
}
