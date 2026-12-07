import { renderMail, type MailLayout } from "@/lib/mail-template";
import { company, siteUrl, telHref, type Contact } from "@/lib/site";

/**
 * E-mail via Brevo's transactional API (https://developers.brevo.com/reference/sendtransacemail).
 *
 * Env vars (server only, never NEXT_PUBLIC_):
 * - BREVO_API_KEY  API key from Brevo → SMTP & API → API keys
 * - MAIL_FROM      sender address on a domain verified in Brevo, e.g. noreply@blindersschoonmaakdienstenbv.nl
 * - MAIL_TO        optional; where notifications go. Defaults to the e-mail address set in /admin/gegevens.
 *
 * Without BREVO_API_KEY or MAIL_FROM nothing is sent: requests are still
 * stored and visible in /admin.
 */

export type AanvraagMail = {
  soort: "offerte" | "terugbellen";
  bedrijf: string | null;
  naam: string | null;
  email: string | null;
  telefoon: string | null;
  dienst: string | null;
  bericht: string | null;
};

/** Header values must not contain line breaks. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

/** Subject, HTML and plain text of the notification; also used by the preview script. */
export function aanvraagMailContent(a: AanvraagMail, assetBase?: string) {
  const kind = a.soort === "offerte" ? "Offerte-aanvraag" : "Terugbelverzoek";
  const rows = (
    [
      ["Bedrijf", a.bedrijf],
      ["Naam", a.naam],
      ["Telefoon", a.telefoon],
      ["E-mail", a.email],
      ["Dienst", a.dienst],
      ["Bericht", a.bericht],
    ] as [string, string | null][]
  ).filter((r): r is [string, string] => Boolean(r[1]));

  const who = a.bedrijf ?? a.naam ?? "onbekend";
  const subject = oneLine(`${kind}: ${who}${a.dienst ? ` (${a.dienst})` : ""}`);
  const html = renderMail({
    preheader: `${who}${a.dienst ? ` · ${a.dienst}` : ""}`,
    eyebrow: "Nieuwe aanvraag via de website",
    title: kind,
    intro: [
      a.soort === "offerte"
        ? `${who} vraagt een offerte aan. Beantwoord deze e-mail om direct te reageren.`
        : `${who} wil teruggebeld worden${a.telefoon ? ` op ${a.telefoon}` : ""}.`,
    ],
    rows,
    button: { label: "Bekijk in het beheer", href: `${siteUrl}/admin` },
    footer: ["Deze melding is automatisch verstuurd door het formulier op de website."],
    assetBase,
  });
  const text = `${kind} via de website\n\n${rows.map(([l, v]) => `${l}: ${v}`).join("\n")}\n\nAlle aanvragen: ${siteUrl}/admin\n`;
  return { subject, html, text };
}

/**
 * Confirmation to the customer: what we received and what happens next.
 * Only possible when they gave an e-mail address. Not sent yet: wire it into
 * submitAanvraag when Blinders agrees with the text.
 */
export function bevestigingMailContent(a: AanvraagMail, contact: Contact, assetBase?: string) {
  const offerte = a.soort === "offerte";
  const dienst = a.dienst && !/^anders|^iets anders/i.test(a.dienst) ? a.dienst.toLowerCase() : null;
  const site = siteUrl.replace(/^https?:\/\//, "");

  const subject = offerte
    ? `Bedankt voor uw aanvraag bij ${company.shortName}`
    : `We bellen u terug | ${company.shortName}`;
  const intro = [
    a.naam ? `Beste ${oneLine(a.naam)},` : "Beste heer, mevrouw,",
    offerte
      ? `Bedankt voor uw offerte-aanvraag${dienst ? ` voor ${dienst}` : ""}. We hebben alles goed ontvangen en gaan ermee aan de slag.`
      : `Bedankt voor uw terugbelverzoek. We bellen u zo snel mogelijk terug${a.telefoon ? ` op ${a.telefoon}` : ""}.`,
    "Wilt u nog iets aanvullen of heeft u een vraag? Beantwoord dan gewoon deze e-mail.",
  ];
  const steps: NonNullable<MailLayout["steps"]> = {
    heading: "Wat gebeurt er nu?",
    items: [
      { title: "Aanvraag ontvangen", text: "Uw aanvraag staat bij ons, u hoeft verder niets te doen." },
      offerte
        ? { title: "We nemen contact op", text: "We bespreken met u wat er schoongemaakt moet worden en hoe vaak." }
        : { title: "We bellen u", text: "We bespreken uw vraag en wat er schoongemaakt moet worden." },
      { title: "Offerte op maat", text: "U ontvangt een vrijblijvende offerte voor uw situatie." },
    ],
  };
  const rows = (
    [
      ["Dienst", a.dienst],
      ["Bedrijf", a.bedrijf],
      ["Telefoon", a.telefoon],
      ["Uw bericht", a.bericht],
    ] as [string, string | null][]
  ).filter((r): r is [string, string] => Boolean(r[1]));
  const lines = [
    ...(contact.phone ? [{ label: "Telefoon", value: contact.phone, href: telHref(contact.phone) }] : []),
    ...(contact.email ? [{ label: "E-mail", value: contact.email, href: `mailto:${contact.email}` }] : []),
    ...(contact.hours ? [{ label: "Bereikbaar", value: contact.hours }] : []),
  ];
  // The template adds the company name and website below this line.
  const companyLine = [contact.address, contact.kvk ? `KvK ${contact.kvk}` : null].filter(Boolean).join(" · ");

  const html = renderMail({
    preheader: offerte
      ? "We hebben uw aanvraag ontvangen. Dit is wat er nu gebeurt."
      : "We hebben uw terugbelverzoek ontvangen en bellen u zo snel mogelijk.",
    eyebrow: "Aanvraag ontvangen",
    title: offerte ? "Bedankt voor uw aanvraag" : "We bellen u terug",
    intro,
    steps,
    rowsTitle: "Uw aanvraag",
    rows,
    contact: lines.length ? { heading: "Liever direct contact?", lines } : undefined,
    footer: [
      `U ontvangt deze e-mail omdat u op ${site} een aanvraag deed. Hoe we met uw gegevens omgaan leest u in onze privacyverklaring: ${siteUrl}/privacy`,
      ...(companyLine ? [companyLine] : []),
    ],
    assetBase,
  });
  const text = [
    ...intro,
    "",
    "Wat gebeurt er nu?",
    ...steps.items.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`),
    "",
    "Uw aanvraag",
    ...rows.map(([l, v]) => `${l}: ${v}`),
    ...(lines.length ? ["", "Liever direct contact?", ...lines.map((l) => `${l.label}: ${l.value}`)] : []),
    "",
    [company.name, companyLine].filter(Boolean).join(" · "),
    `Privacyverklaring: ${siteUrl}/privacy`,
  ].join("\n");
  return { subject, html, text };
}

/**
 * Tells Blinders about a new offerte or terugbelverzoek. Never throws: a
 * failed e-mail is logged and the request stays in /admin.
 */
export async function sendAanvraagMail(a: AanvraagMail, fallbackTo: string | null): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM;
  const to = process.env.MAIL_TO || fallbackTo;
  if (!apiKey || !from || !to) {
    if (apiKey || from) console.error("sendAanvraagMail: BREVO_API_KEY, MAIL_FROM or a recipient is missing");
    return;
  }

  const { subject, html, text } = aanvraagMailContent(a);
  const body = {
    sender: { name: company.name, email: from },
    to: [{ email: to }],
    // Answering the e-mail goes straight to the customer.
    ...(a.email ? { replyTo: { email: a.email, ...(a.naam ? { name: oneLine(a.naam) } : {}) } } : {}),
    subject,
    htmlContent: html,
    textContent: text,
    tags: ["aanvraag", a.soort],
  };

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("sendAanvraagMail: Brevo answered", res.status, await res.text());
  } catch (err) {
    console.error("sendAanvraagMail: request failed", err);
  }
}
