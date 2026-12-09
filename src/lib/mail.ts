import type { Locale } from "@/lib/i18n";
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
  /** Dutch service title, as stored. */
  dienst: string | null;
  bericht: string | null;
  werkadres?: string | null;
  oppervlakte?: number | null;
  /** yyyy-mm-dd */
  gewenste_datum?: string | null;
  /** Dutch value, as stored (see frequencyOptions). */
  frequentie?: string | null;
  opmerkingen?: string | null;
  /** Number of photos sent along. */
  fotos?: number;
};

/** Header values must not contain line breaks. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

const formatDate = (iso: string, lang: Locale) =>
  new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));

/** Label/value rows without the empty ones. */
const present = (rows: [string, string | null | undefined][]) =>
  rows.filter((r): r is [string, string] => Boolean(r[1]));

/** Subject, HTML and plain text of the notification; also used by the preview script. */
export function aanvraagMailContent(a: AanvraagMail, assetBase?: string) {
  const kind = a.soort === "offerte" ? "Offerte-aanvraag" : "Terugbelverzoek";
  const rows = present([
    ["Bedrijf", a.bedrijf],
    ["Naam", a.naam],
    ["Telefoon", a.telefoon],
    ["E-mail", a.email],
    ["Dienst", a.dienst],
    ["Werkadres", a.werkadres],
    ["Oppervlakte", a.oppervlakte ? `${a.oppervlakte} m²` : null],
    ["Gewenste startdatum", a.gewenste_datum ? formatDate(a.gewenste_datum, "nl") : null],
    ["Hoe vaak", a.frequentie],
    ["Bericht", a.bericht],
    ["Opmerkingen", a.opmerkingen],
    ["Foto's", a.fotos ? `${a.fotos} (te bekijken in het beheer)` : null],
  ]);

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

/** Texts of the customer confirmation, per language. */
const confirmation = {
  nl: {
    subjectQuote: `Bedankt voor uw aanvraag bij ${company.shortName}`,
    subjectCallback: `We bellen u terug | ${company.shortName}`,
    greeting: (name: string | null) => (name ? `Beste ${name},` : "Beste heer, mevrouw,"),
    thanksQuote: (service: string | null) =>
      `Bedankt voor uw offerte-aanvraag${service ? ` voor ${service}` : ""}. We hebben alles goed ontvangen en gaan ermee aan de slag.`,
    thanksCallback: (phone: string | null) =>
      `Bedankt voor uw terugbelverzoek. We bellen u zo snel mogelijk terug${phone ? ` op ${phone}` : ""}.`,
    reply: "Wilt u nog iets aanvullen of heeft u een vraag? Beantwoord dan gewoon deze e-mail.",
    preheaderQuote: "We hebben uw aanvraag ontvangen. Dit is wat er nu gebeurt.",
    preheaderCallback: "We hebben uw terugbelverzoek ontvangen en bellen u zo snel mogelijk.",
    eyebrow: "Aanvraag ontvangen",
    titleQuote: "Bedankt voor uw aanvraag",
    titleCallback: "We bellen u terug",
    stepsHeading: "Wat gebeurt er nu?",
    stepReceived: { title: "Aanvraag ontvangen", text: "Uw aanvraag staat bij ons, u hoeft verder niets te doen." },
    stepContact: { title: "We nemen contact op", text: "We bespreken met u wat er schoongemaakt moet worden en hoe vaak." },
    stepCall: { title: "We bellen u", text: "We bespreken uw vraag en wat er schoongemaakt moet worden." },
    stepQuote: { title: "Offerte op maat", text: "U ontvangt een vrijblijvende offerte voor uw situatie." },
    rowsTitle: "Uw aanvraag",
    rows: {
      service: "Dienst",
      company: "Bedrijf",
      phone: "Telefoon",
      address: "Werkadres",
      area: "Oppervlakte",
      date: "Gewenste startdatum",
      frequency: "Hoe vaak",
      message: "Uw bericht",
      notes: "Opmerkingen",
      photos: "Foto's",
    },
    photos: (n: number) => (n === 1 ? "1 foto meegestuurd" : `${n} foto's meegestuurd`),
    contactHeading: "Liever direct contact?",
    email: "E-mail",
    why: (site: string) =>
      `U ontvangt deze e-mail omdat u op ${site} een aanvraag deed. Hoe we met uw gegevens omgaan leest u in onze privacyverklaring: ${siteUrl}/privacy`,
    privacy: "Privacyverklaring",
    privacyHref: `${siteUrl}/privacy`,
  },
  en: {
    subjectQuote: `Thank you for your request to ${company.shortName}`,
    subjectCallback: `We will call you back | ${company.shortName}`,
    greeting: (name: string | null) => (name ? `Dear ${name},` : "Dear Sir or Madam,"),
    thanksQuote: (service: string | null) =>
      `Thank you for your quote request${service ? ` for ${service}` : ""}. We have received everything and are getting started on it.`,
    thanksCallback: (phone: string | null) =>
      `Thank you for your callback request. We will call you back as soon as possible${phone ? ` on ${phone}` : ""}.`,
    reply: "Would you like to add something or do you have a question? Simply reply to this e-mail.",
    preheaderQuote: "We have received your request. This is what happens next.",
    preheaderCallback: "We have received your callback request and will call you as soon as possible.",
    eyebrow: "Request received",
    titleQuote: "Thank you for your request",
    titleCallback: "We will call you back",
    stepsHeading: "What happens next?",
    stepReceived: { title: "Request received", text: "We have your request, there is nothing else you need to do." },
    stepContact: { title: "We get in touch", text: "We discuss with you what needs cleaning and how often." },
    stepCall: { title: "We call you", text: "We discuss your question and what needs cleaning." },
    stepQuote: { title: "A quote that fits", text: "You receive a no-obligation quote for your situation." },
    rowsTitle: "Your request",
    rows: {
      service: "Service",
      company: "Company",
      phone: "Phone",
      address: "Work address",
      area: "Floor area",
      date: "Preferred start date",
      frequency: "How often",
      message: "Your message",
      notes: "Notes",
      photos: "Photos",
    },
    photos: (n: number) => (n === 1 ? "1 photo sent" : `${n} photos sent`),
    contactHeading: "Prefer to talk directly?",
    email: "E-mail",
    why: (site: string) =>
      `You are receiving this e-mail because you sent a request on ${site}. How we handle your details is explained in our privacy statement: ${siteUrl}/en/privacy`,
    privacy: "Privacy statement",
    privacyHref: `${siteUrl}/en/privacy`,
  },
} satisfies Record<Locale, unknown>;

/** English labels of the stored (Dutch) frequency values. */
const frequencyEn: Record<string, string> = {
  Eenmalig: "One-off",
  Dagelijks: "Daily",
  "Meerdere keren per week": "Several times a week",
  Wekelijks: "Weekly",
  "Om de week": "Every other week",
  Maandelijks: "Monthly",
  "In overleg": "To be discussed",
};

export type ConfirmationOptions = {
  lang?: Locale;
  /** Service title in the visitor's language; defaults to the stored Dutch title. */
  serviceLabel?: string | null;
  assetBase?: string;
};

/** Confirmation to the customer: what we received and what happens next. */
export function bevestigingMailContent(
  a: AanvraagMail,
  contact: Contact,
  { lang = "nl", serviceLabel, assetBase }: ConfirmationOptions = {},
) {
  const t = confirmation[lang];
  const offerte = a.soort === "offerte";
  const service = serviceLabel ?? a.dienst;
  const isOther = !a.dienst || /^anders|^iets anders/i.test(a.dienst);
  const serviceInText = !isOther && service ? (lang === "nl" ? service.toLowerCase() : service) : null;
  const site = siteUrl.replace(/^https?:\/\//, "");

  const subject = offerte ? t.subjectQuote : t.subjectCallback;
  const intro = [
    t.greeting(a.naam ? oneLine(a.naam) : null),
    offerte ? t.thanksQuote(serviceInText) : t.thanksCallback(a.telefoon),
    t.reply,
  ];
  const steps: NonNullable<MailLayout["steps"]> = {
    heading: t.stepsHeading,
    items: [t.stepReceived, offerte ? t.stepContact : t.stepCall, t.stepQuote],
  };
  const frequency = a.frequentie && lang === "en" ? (frequencyEn[a.frequentie] ?? a.frequentie) : a.frequentie;
  const rows = present([
    [t.rows.service, service],
    [t.rows.company, a.bedrijf],
    [t.rows.phone, a.telefoon],
    [t.rows.address, a.werkadres],
    [t.rows.area, a.oppervlakte ? `${a.oppervlakte} m²` : null],
    [t.rows.date, a.gewenste_datum ? formatDate(a.gewenste_datum, lang) : null],
    [t.rows.frequency, frequency],
    [t.rows.message, a.bericht],
    [t.rows.notes, a.opmerkingen],
    [t.rows.photos, a.fotos ? t.photos(a.fotos) : null],
  ]);
  const lines = [
    ...(contact.phone ? [{ label: t.rows.phone, value: contact.phone, href: telHref(contact.phone) }] : []),
    ...(contact.email ? [{ label: t.email, value: contact.email, href: `mailto:${contact.email}` }] : []),
  ];
  // The template adds the company name and website below this line.
  const companyLine = [contact.address, contact.kvk ? `KvK ${contact.kvk}` : null].filter(Boolean).join(" · ");

  const html = renderMail({
    lang,
    preheader: offerte ? t.preheaderQuote : t.preheaderCallback,
    eyebrow: t.eyebrow,
    title: offerte ? t.titleQuote : t.titleCallback,
    intro,
    steps,
    rowsTitle: t.rowsTitle,
    rows,
    contact: lines.length ? { heading: t.contactHeading, lines } : undefined,
    footer: [t.why(site), ...(companyLine ? [companyLine] : [])],
    assetBase,
  });
  const text = [
    ...intro,
    "",
    t.stepsHeading,
    ...steps.items.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`),
    "",
    t.rowsTitle,
    ...rows.map(([l, v]) => `${l}: ${v}`),
    ...(lines.length ? ["", t.contactHeading, ...lines.map((l) => `${l.label}: ${l.value}`)] : []),
    "",
    [company.name, companyLine].filter(Boolean).join(" · "),
    `${t.privacy}: ${t.privacyHref}`,
  ].join("\n");
  return { subject, html, text };
}

type BrevoMail = {
  to: { email: string; name?: string };
  replyTo?: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
  tags: string[];
};

/** Sends one e-mail through Brevo. Never throws: failures are logged. */
async function sendMail(mail: BrevoMail, context: string): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from) {
    if (apiKey || from) console.error(`${context}: BREVO_API_KEY or MAIL_FROM is missing`);
    return;
  }
  const body = {
    sender: { name: company.name, email: from },
    to: [mail.to],
    ...(mail.replyTo ? { replyTo: mail.replyTo } : {}),
    subject: mail.subject,
    htmlContent: mail.html,
    textContent: mail.text,
    tags: mail.tags,
  };
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`${context}: Brevo answered`, res.status, await res.text());
  } catch (err) {
    console.error(`${context}: request failed`, err);
  }
}

/**
 * Tells Blinders about a new offerte or terugbelverzoek. Never throws: a
 * failed e-mail is logged and the request stays in /admin.
 */
export async function sendAanvraagMail(a: AanvraagMail, fallbackTo: string | null): Promise<void> {
  const to = process.env.MAIL_TO || fallbackTo;
  if (!to) return;
  const { subject, html, text } = aanvraagMailContent(a);
  await sendMail(
    {
      to: { email: to },
      // Answering the e-mail goes straight to the customer.
      ...(a.email ? { replyTo: { email: a.email, ...(a.naam ? { name: oneLine(a.naam) } : {}) } } : {}),
      subject,
      html,
      text,
      tags: ["aanvraag", a.soort],
    },
    "sendAanvraagMail",
  );
}

/**
 * Confirms the request to the customer, when they gave an e-mail address.
 * Answering it goes to Blinders. Never throws.
 */
export async function sendBevestigingMail(
  a: AanvraagMail,
  contact: Contact,
  options: Omit<ConfirmationOptions, "assetBase">,
): Promise<void> {
  if (!a.email) return;
  const { subject, html, text } = bevestigingMailContent(a, contact, options);
  const replyTo = process.env.MAIL_TO || contact.email;
  await sendMail(
    {
      to: { email: a.email, ...(a.naam ? { name: oneLine(a.naam) } : {}) },
      ...(replyTo ? { replyTo: { email: replyTo, name: company.name } } : {}),
      subject,
      html,
      text,
      tags: ["bevestiging", a.soort],
    },
    "sendBevestigingMail",
  );
}
