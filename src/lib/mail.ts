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

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Header values must not contain line breaks. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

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

  const kind = a.soort === "offerte" ? "Offerte-aanvraag" : "Terugbelverzoek";
  const rows: [string, string | null][] = [
    ["Bedrijf", a.bedrijf],
    ["Naam", a.naam],
    ["Telefoon", a.telefoon],
    ["E-mail", a.email],
    ["Dienst", a.dienst],
    ["Bericht", a.bericht],
  ];
  const filled = rows.filter((r): r is [string, string] => Boolean(r[1]));

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#0b1424;line-height:1.5">
<h2 style="margin:0 0 16px">${kind} via de website</h2>
<table cellpadding="6" style="border-collapse:collapse">
${filled
  .map(
    ([label, value]) =>
      `<tr><td style="color:#4a5668;vertical-align:top;padding-right:16px">${label}</td><td style="white-space:pre-wrap">${escape(value)}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin-top:24px"><a href="${siteUrl}/admin" style="color:#00143c">Alle aanvragen in het beheer</a></p>
</body></html>`;
  const text = `${kind} via de website\n\n${filled.map(([l, v]) => `${l}: ${v}`).join("\n")}\n\nAlle aanvragen: ${siteUrl}/admin\n`;

  const body = {
    sender: { name: company.name, email: from },
    to: [{ email: to }],
    // Answering the e-mail goes straight to the customer.
    ...(a.email ? { replyTo: { email: a.email, ...(a.naam ? { name: oneLine(a.naam) } : {}) } } : {}),
    subject: oneLine(`${kind}: ${a.bedrijf ?? a.naam ?? "onbekend"}${a.dienst ? ` (${a.dienst})` : ""}`),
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
