import { renderMail } from "@/lib/mail-template";
import { company, siteUrl } from "@/lib/site";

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
