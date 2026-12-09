import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/Placeholder";
import { getSiteContent } from "@/lib/content";
import { fill, getDictionary } from "@/lib/dictionaries";
import { alternates, isLocale } from "@/lib/i18n";
import { company, type Contact } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: `${t.privacy.title} — ${company.name}`,
    description: fill(t.privacy.description, { company: company.name }),
    alternates: alternates(lang, "/privacy"),
  };
}

const h2 = "mt-12 font-display text-2xl font-bold tracking-tight text-ink";
const p = "mt-4 leading-7 text-ink";
const ul = "mt-4 list-disc space-y-2 pl-6 leading-7 text-ink marker:text-gold-text";

/**
 * Privacy statement (AVG/GDPR). Describes only what the site actually does:
 * the two forms store requests in Supabase and send a notification e-mail via
 * Brevo; no tracking or analytics cookies.
 * Update it when that changes (e.g. analytics).
 */
export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { contact } = await getSiteContent(lang);
  return lang === "en" ? <PrivacyEn contact={contact} /> : <PrivacyNl contact={contact} />;
}

function EmailLink({ contact }: { contact: Contact }) {
  return contact.email ? (
    <a href={`mailto:${contact.email}`} className="font-semibold text-navy underline underline-offset-4">
      {contact.email}
    </a>
  ) : (
    <Placeholder>e-mail</Placeholder>
  );
}

function PrivacyNl({ contact }: { contact: Contact }) {
  const email = <EmailLink contact={contact} />;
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

/** English translation of the statement above; keep both in step. Draft: to be checked by Blinders. */
function PrivacyEn({ contact }: { contact: Contact }) {
  const email = <EmailLink contact={contact} />;
  return (
    <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8 md:py-20">
      <h1 className="enter font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">Privacy statement</h1>
      <p style={{ "--i": 1 } as React.CSSProperties} className="enter mt-4 text-muted">
        Last updated on 8 December 2026
      </p>

      <p className={p}>
        This statement explains which details {company.name} collects through this website, what we use them for
        and what your rights are. We comply with the General Data Protection Regulation (GDPR, in Dutch: AVG).
      </p>

      <h2 className={h2}>Who we are</h2>
      <p className={p}>
        {company.name}
        <br />
        {contact.address ?? <Placeholder>address</Placeholder>}
        <br />
        KvK (Chamber of Commerce) number: {contact.kvk ?? <Placeholder>KvK number</Placeholder>}
        <br />
        E-mail: {email}
      </p>

      <h2 className={h2}>What we collect</h2>
      <p className={p}>Only the details you enter yourself in the quote form or the call-back form:</p>
      <ul className={ul}>
        <li>company name</li>
        <li>your name</li>
        <li>e-mail address and/or phone number</li>
        <li>the service you are contacting us about</li>
        <li>your message, if you write one</li>
      </ul>

      <h2 className={h2}>What we use them for</h2>
      <p className={p}>
        We only use your details to respond to your request: to call you back, answer your question and prepare a
        quote. We do so because you ask us to, before there is an agreement (Article 6(1)(b) GDPR). We do not use
        your details for advertising and do not sell them to others.
      </p>

      <h2 className={h2}>How long we keep them</h2>
      <p className={p}>
        We keep your request for as long as needed to help you, and no longer than two years after our last
        contact. If you become a customer, we keep the details the law requires for our accounts for as long as
        the law prescribes (usually seven years).
      </p>

      <h2 className={h2}>Who we share them with</h2>
      <p className={p}>
        Your details are stored with parties that provide the technology of this website for us. They may only
        use your details on our instructions:
      </p>
      <ul className={ul}>
        <li>Supabase, for the database in which requests are stored;</li>
        <li>Vercel, for hosting the website;</li>
        <li>Brevo, for the e-mail that notifies us of your request.</li>
      </ul>
      <p className={p}>
        Where details may be processed outside the European Union, this is based on the European Commission&rsquo;s
        standard contractual clauses or the EU-US Data Privacy Framework.
      </p>

      <h2 className={h2}>Cookies</h2>
      <p className={p}>
        This website does not use cookies to track you, for statistics or for advertising. Only staff who log in
        to the admin area get a cookie to stay logged in.
      </p>

      <h2 className={h2}>Security</h2>
      <p className={p}>
        The website uses a secure connection (https). Only {company.shortName} staff with their own account can
        view the requests.
      </p>

      <h2 className={h2}>Your rights</h2>
      <p className={p}>
        You may ask us which details we hold about you, have them corrected or deleted, restrict their use, object
        to their use, or receive them in a common file format. E-mail {email} to do so. We respond within one
        month.
      </p>
      <p className={p}>
        If you disagree with how we handle your details, you can file a complaint with the{" "}
        <a
          href="https://www.autoriteitpersoonsgegevens.nl/en"
          className="font-semibold text-navy underline underline-offset-4"
          rel="noopener"
        >
          Dutch Data Protection Authority (Autoriteit Persoonsgegevens)
        </a>
        .
      </p>

      <h2 className={h2}>Changes</h2>
      <p className={p}>
        When the website changes, we update this statement. The date at the top shows when that last happened.
      </p>
    </article>
  );
}
