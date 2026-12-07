import type { Metadata } from "next";
import { Placeholder } from "@/components/Placeholder";
import { getSiteContent } from "@/lib/content";
import { company } from "@/lib/site";

export const metadata: Metadata = {
  title: `Privacyverklaring — ${company.name}`,
  description: `Hoe ${company.name} omgaat met de gegevens die u via deze website stuurt.`,
  alternates: { canonical: "/privacy" },
};

const h2 = "mt-12 font-display text-2xl font-bold tracking-tight text-ink";
const p = "mt-4 leading-7 text-ink";
const ul = "mt-4 list-disc space-y-2 pl-6 leading-7 text-ink marker:text-gold-text";

/**
 * Privacy statement (AVG/GDPR). Describes only what the site actually does:
 * the two forms store requests in Supabase and send a notification e-mail via
 * Brevo; no tracking or analytics cookies.
 * Update it when that changes (e.g. analytics).
 */
export default async function PrivacyPage() {
  const { contact } = await getSiteContent();
  const email = contact.email ? (
    <a href={`mailto:${contact.email}`} className="font-semibold text-navy underline underline-offset-4">
      {contact.email}
    </a>
  ) : (
    <Placeholder>e-mail</Placeholder>
  );

  return (
    <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8 md:py-20">
      <h1 className="enter font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">Privacyverklaring</h1>
      <p style={{ "--i": 1 } as React.CSSProperties} className="enter mt-4 text-muted">
        Laatst bijgewerkt op 7 december 2026
      </p>

      <p className={p}>
        In deze verklaring leest u welke gegevens {company.name} verzamelt via deze website, waarvoor we die
        gebruiken en welke rechten u heeft. We houden ons daarbij aan de Algemene verordening
        gegevensbescherming (AVG).
      </p>

      <h2 className={h2}>Wie zijn wij</h2>
      <p className={p}>
        {company.name}
        <br />
        {contact.address ?? <Placeholder>adres</Placeholder>}
        <br />
        KvK-nummer: {contact.kvk ?? <Placeholder>KvK-nummer</Placeholder>}
        <br />
        E-mail: {email}
      </p>

      <h2 className={h2}>Welke gegevens we verzamelen</h2>
      <p className={p}>
        Alleen de gegevens die u zelf invult in het offerteformulier of het terugbelformulier:
      </p>
      <ul className={ul}>
        <li>bedrijfsnaam</li>
        <li>uw naam</li>
        <li>e-mailadres en/of telefoonnummer</li>
        <li>de dienst waarvoor u contact opneemt</li>
        <li>uw bericht, als u dat invult</li>
      </ul>

      <h2 className={h2}>Waarvoor we ze gebruiken</h2>
      <p className={p}>
        We gebruiken uw gegevens alleen om op uw aanvraag te reageren: om u terug te bellen, uw vraag te
        beantwoorden en een offerte te maken. Dat doen we omdat u ons daarom vraagt, voordat er een
        overeenkomst is (artikel 6 lid 1 sub b AVG). We gebruiken uw gegevens niet voor reclame en verkopen ze
        niet aan anderen.
      </p>

      <h2 className={h2}>Hoe lang we ze bewaren</h2>
      <p className={p}>
        We bewaren uw aanvraag zolang dat nodig is om u te helpen, en niet langer dan twee jaar na ons laatste
        contact. Wordt u klant, dan bewaren we de gegevens die we volgens de wet voor onze administratie moeten
        bewaren zo lang als de wet dat voorschrijft (meestal zeven jaar).
      </p>

      <h2 className={h2}>Met wie we ze delen</h2>
      <p className={p}>
        Uw gegevens worden opgeslagen bij partijen die de techniek van deze website voor ons verzorgen. Zij
        mogen uw gegevens alleen in onze opdracht gebruiken:
      </p>
      <ul className={ul}>
        <li>Supabase, voor de database waarin aanvragen worden opgeslagen;</li>
        <li>Vercel, voor het hosten van de website;</li>
        <li>Brevo, voor de e-mail waarmee wij een melding van uw aanvraag ontvangen.</li>
      </ul>
      <p className={p}>
        Waar gegevens buiten de Europese Unie kunnen worden verwerkt, gebeurt dat op basis van de
        standaardcontractbepalingen van de Europese Commissie of het EU-VS-gegevensprivacykader.
      </p>

      <h2 className={h2}>Cookies</h2>
      <p className={p}>
        Deze website gebruikt geen cookies om u te volgen, voor statistieken of voor advertenties. Alleen
        medewerkers die inloggen op het beheergedeelte krijgen een cookie om ingelogd te blijven.
      </p>

      <h2 className={h2}>Beveiliging</h2>
      <p className={p}>
        De website gebruikt een beveiligde verbinding (https). Alleen medewerkers van {company.shortName} met een
        eigen account kunnen de aanvragen inzien.
      </p>

      <h2 className={h2}>Uw rechten</h2>
      <p className={p}>
        U mag ons vragen welke gegevens we van u hebben, ze laten verbeteren of verwijderen, het gebruik ervan
        laten beperken, bezwaar maken tegen het gebruik, of ze in een gangbaar bestand ontvangen. Mail daarvoor
        naar {email}. We reageren binnen een maand.
      </p>
      <p className={p}>
        Bent u het niet eens met hoe we met uw gegevens omgaan, dan kunt u een klacht indienen bij de{" "}
        <a
          href="https://www.autoriteitpersoonsgegevens.nl"
          className="font-semibold text-navy underline underline-offset-4"
          rel="noopener"
        >
          Autoriteit Persoonsgegevens
        </a>
        .
      </p>

      <h2 className={h2}>Wijzigingen</h2>
      <p className={p}>
        Als de website verandert, passen we deze verklaring aan. De datum bovenaan laat zien wanneer dat voor het
        laatst is gebeurd.
      </p>
    </article>
  );
}
