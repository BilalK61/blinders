import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/Icon";
import { PageHeader } from "@/components/admin/PageHeader";
import { RequestActions } from "@/components/admin/RequestActions";
import { alertError, badgeAccent, badgeMuted, card, link, td, th, tr } from "@/components/admin/ui";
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
  // Added in 20261209000000_offerte_v2_whatsapp.sql (missing until it has run).
  werkadres?: string | null;
  oppervlakte?: number | null;
  gewenste_datum?: string | null;
  frequentie?: string | null;
  opmerkingen?: string | null;
  fotos?: string[];
  taal?: "nl" | "en";
};

/** Temporary links to the photos in the private bucket, by storage path. */
type PhotoUrls = Map<string, string>;

const dayFormat = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dateFormat = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Amsterdam",
});

/** Requests received in the last `days` days. */
function countLastDays(rows: Aanvraag[], days: number) {
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  return rows.filter((r) => new Date(r.created_at).getTime() >= since).length;
}

export default async function RequestsPage({ searchParams }: PageProps<"/admin">) {
  const { status } = await searchParams;
  const showHandled = status === "afgehandeld";

  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("aanvragen").select("*").order("created_at", { ascending: false });

  if (error) {
    return <p className={alertError}>De aanvragen konden niet worden geladen. Vernieuw de pagina.</p>;
  }
  const rows = data as Aanvraag[];
  const open = rows.filter((r) => !r.afgehandeld);
  const handled = rows.filter((r) => r.afgehandeld);
  const thisWeek = countLastDays(rows, 7);
  const shown = showHandled ? handled : open;

  // Signed links for the photos on this tab, valid for an hour.
  const paths = shown.flatMap((r) => r.fotos ?? []);
  const photoUrls: PhotoUrls = new Map();
  if (paths.length) {
    const { data: signed, error: signError } = await supabase.storage
      .from("aanvraag-fotos")
      .createSignedUrls(paths, 60 * 60);
    if (signError) console.error("RequestsPage: signed photo URLs", signError.message);
    signed?.forEach((s) => s.path && s.signedUrl && photoUrls.set(s.path, s.signedUrl));
  }

  return (
    <>
      <PageHeader title="Aanvragen" description="Offerteaanvragen en terugbelverzoeken van de website, nieuwste eerst." />

      <section aria-label="Overzicht" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat i={1} icon="inbox" value={open.length} label="Open" attention={open.length > 0} />
        <Stat i={2} icon="calendar" value={thisWeek} label="Afgelopen 7 dagen" />
        <Stat i={3} icon="check" value={handled.length} label="Afgehandeld" />
        <Stat i={4} icon="file" value={rows.length} label="Totaal" />
      </section>

      <section style={{ "--i": 5 } as React.CSSProperties} className={`a-rise ${card} mt-6 overflow-hidden`} aria-labelledby="lijst">
        <h2 id="lijst" className="sr-only">
          {showHandled ? "Afgehandelde aanvragen" : "Open aanvragen"}
        </h2>
        <nav aria-label="Filter" className="flex gap-6 border-b border-a-border px-4 sm:px-5">
          <Tab href="/admin" active={!showHandled} label="Open" count={open.length} />
          <Tab href="/admin?status=afgehandeld" active={showHandled} label="Afgehandeld" count={handled.length} />
        </nav>

        {shown.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={th}>Aanvraag</th>
                  <th scope="col" className={th}>Dienst</th>
                  <th scope="col" className={th}>Contact</th>
                  <th scope="col" className={th}>Ontvangen</th>
                  <th scope="col" className={`${th} text-right`}>
                    <span className="sr-only">Acties</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <Row key={r.id} r={r} photoUrls={photoUrls} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-8 text-sm text-a-muted">
            {showHandled ? "Nog geen afgehandelde aanvragen." : "Geen open aanvragen. Alles is bijgewerkt."}
          </p>
        )}
      </section>
    </>
  );
}

function Stat({
  icon,
  value,
  label,
  attention = false,
  i,
}: {
  icon: IconName;
  value: number;
  label: string;
  attention?: boolean;
  i: number;
}) {
  return (
    <div
      style={{ "--i": i } as React.CSSProperties}
      className={`a-rise flex items-center gap-3.5 rounded-a-card border px-4 py-4 shadow-a-sm sm:px-5 ${
        attention ? "border-a-attn-tint bg-a-attn-soft" : "border-a-border bg-a-card"
      }`}
    >
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-a ${
          attention ? "bg-a-card text-a-attn" : "bg-a-accent-soft text-a-accent"
        }`}
      >
        <Icon name={icon} className="size-5" />
      </span>
      <div className="min-w-0">
        <p className={`text-2xl leading-tight font-extrabold tabular-nums ${attention ? "text-a-attn" : "text-a-ink"}`}>
          {value}
        </p>
        <p className="truncate text-[13px] text-a-muted">{label}</p>
      </div>
    </div>
  );
}

function Tab({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`-mb-px flex items-center gap-2 border-b-3 py-3.5 text-sm font-semibold transition-colors ${
        active ? "border-a-accent text-a-ink" : "border-transparent text-a-muted hover:text-a-ink"
      }`}
    >
      {label}
      <span className={active ? badgeAccent : badgeMuted}>{count}</span>
    </Link>
  );
}

function Row({ r, photoUrls }: { r: Aanvraag; photoUrls: PhotoUrls }) {
  const details = (
    [
      ["Werkadres", r.werkadres],
      ["Oppervlakte", r.oppervlakte ? `${r.oppervlakte} m²` : null],
      ["Startdatum", r.gewenste_datum ? dayFormat.format(new Date(`${r.gewenste_datum}T00:00:00Z`)) : null],
      ["Hoe vaak", r.frequentie],
      ["Bericht", r.bericht],
      ["Opmerkingen", r.opmerkingen],
    ] as [string, string | null | undefined][]
  ).filter((d): d is [string, string] => Boolean(d[1]));
  const photos = r.fotos ?? [];

  return (
    <tr className={tr}>
      <td className={td}>
        <p className="font-semibold text-a-ink">{r.bedrijf}</p>
        <p className="text-a-muted">
          {r.naam} · {r.soort === "offerte" ? "Offerte" : "Terugbellen"}
        </p>
        {(details.length > 0 || photos.length > 0) && (
          <details className="mt-1.5 max-w-md">
            <summary className="cursor-pointer text-[13px] font-semibold text-a-accent hover:text-a-accent-hover">
              Details bekijken{photos.length ? ` · ${photos.length} foto${photos.length === 1 ? "" : "'s"}` : ""}
            </summary>
            <dl className="mt-2 grid gap-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[12px] font-semibold tracking-wide text-a-muted uppercase">{label}</dt>
                  <dd className="whitespace-pre-line leading-6 text-a-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {photos.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Foto's">
                {photos.map((path, i) => {
                  const url = photoUrls.get(path);
                  return (
                    <li key={path}>
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block size-20 overflow-hidden rounded-a border border-a-border"
                        >
                          {/* Signed URL that expires: not for next/image. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt={`Foto ${i + 1} bij de aanvraag van ${r.bedrijf}`} className="size-full object-cover" />
                        </a>
                      ) : (
                        <span className="text-[13px] text-a-muted">Foto {i + 1} niet beschikbaar</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </details>
        )}
      </td>
      <td className={td}>
        <span className={badgeAccent}>{r.dienst}</span>
      </td>
      <td className={`${td} whitespace-nowrap`}>
        {r.telefoon && (
          <a href={telHref(r.telefoon)} className={`${link} block`}>
            {r.telefoon}
          </a>
        )}
        {r.email && (
          <a href={`mailto:${r.email}`} className={`${link} block font-normal`}>
            {r.email}
          </a>
        )}
      </td>
      <td className={`${td} whitespace-nowrap text-a-muted`}>
        <time dateTime={r.created_at}>{dateFormat.format(new Date(r.created_at))}</time>
      </td>
      <td className={`${td} text-right`}>
        <RequestActions id={r.id} handled={r.afgehandeld} label={r.bedrijf} />
      </td>
    </tr>
  );
}
