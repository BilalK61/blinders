import type { Metadata } from "next";
import { RequestActions } from "@/components/admin/RequestActions";
import { card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { telHref } from "@/lib/site";

export const metadata: Metadata = { title: "Aanvragen" };

type Aanvraag = {
  id: string;
  created_at: string;
  soort: "offerte" | "terugbellen";
  bedrijf: string;
  naam: string;
  email: string | null;
  telefoon: string | null;
  dienst: string;
  bericht: string | null;
  afgehandeld: boolean;
};

const dateFormat = new Intl.DateTimeFormat("nl-NL", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Amsterdam",
});

export default async function RequestsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("aanvragen").select("*").order("created_at", { ascending: false });

  if (error) {
    return <p className="text-error">De aanvragen konden niet worden geladen. Vernieuw de pagina.</p>;
  }
  const rows = data as Aanvraag[];
  const open = rows.filter((r) => !r.afgehandeld);
  const handled = rows.filter((r) => r.afgehandeld);

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight">Aanvragen</h1>
      <p className="mt-2 text-muted">Offerteaanvragen en terugbelverzoeken van de website, nieuwste eerst.</p>

      <h2 className="mt-10 text-sm font-semibold uppercase tracking-[0.14em] text-muted">Open ({open.length})</h2>
      {open.length ? (
        <ul className="mt-4 space-y-4">
          {open.map((r) => (
            <RequestCard key={r.id} r={r} />
          ))}
        </ul>
      ) : (
        <p className={`${card} mt-4 p-6 text-muted`}>Geen open aanvragen.</p>
      )}

      {handled.length > 0 && (
        <details className="mt-10">
          <summary className="cursor-pointer text-sm font-semibold uppercase tracking-[0.14em] text-muted">
            Afgehandeld ({handled.length})
          </summary>
          <ul className="mt-4 space-y-4">
            {handled.map((r) => (
              <RequestCard key={r.id} r={r} />
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function RequestCard({ r }: { r: Aanvraag }) {
  return (
    <li className={`${card} p-5 sm:p-6 ${r.afgehandeld ? "opacity-75" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-text">
            {r.soort === "offerte" ? "Offerteaanvraag" : "Terugbelverzoek"} · {r.dienst}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold">{r.bedrijf}</h3>
          <p className="text-muted">{r.naam}</p>
        </div>
        <time dateTime={r.created_at} className="text-sm text-muted">
          {dateFormat.format(new Date(r.created_at))}
        </time>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[15px] font-semibold">
        {r.telefoon && (
          <a href={telHref(r.telefoon)} className="text-navy underline underline-offset-4 hover:text-gold-text">
            {r.telefoon}
          </a>
        )}
        {r.email && (
          <a href={`mailto:${r.email}`} className="text-navy underline underline-offset-4 hover:text-gold-text">
            {r.email}
          </a>
        )}
      </div>

      {r.bericht && <p className="mt-4 whitespace-pre-line leading-7">{r.bericht}</p>}

      <RequestActions id={r.id} handled={r.afgehandeld} />
    </li>
  );
}
