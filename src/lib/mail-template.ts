import { company, siteUrl } from "@/lib/site";

/**
 * Branded HTML e-mail layout (navy header with logo, gold rule, white card).
 * Built for e-mail clients, not browsers: tables, inline styles, web-safe
 * fonts, a 600px column and a "bulletproof" button that also works in
 * Outlook. Colours match the site's tokens (see DESIGN.md).
 *
 * Preview: `npm run email:preview` writes the examples to emails/.
 */

const c = {
  ink: "#0b1424",
  navyDeep: "#000a32",
  navy: "#00143c",
  gold: "#c9a04e",
  goldLight: "#f0d296",
  muted: "#4a5668",
  line: "#dce3eb",
  mist: "#f2f6fa",
  paper: "#ffffff",
};
const font = "Arial, Helvetica, sans-serif";

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

export type MailLayout = {
  /** Shown in the inbox list after the subject; not visible in the mail itself. */
  preheader: string;
  /** Small gold label above the title, e.g. "Nieuwe aanvraag". */
  eyebrow?: string;
  title: string;
  /** Paragraphs under the title (plain text, escaped here). */
  intro?: string[];
  /** Heading above the rows, e.g. "Uw aanvraag". */
  rowsTitle?: string;
  /** Label/value rows (plain text, escaped here; line breaks are kept). */
  rows?: [label: string, value: string][];
  /** Numbered steps with a title and a line of text, e.g. "what happens next". */
  steps?: { heading: string; items: { title: string; text: string }[] };
  /** Light box with contact lines; `href` makes a line a link (tel:, mailto:). */
  contact?: { heading: string; lines: { label: string; value: string; href?: string }[] };
  button?: { label: string; href: string };
  /** Small print in the grey footer (plain text). */
  footer?: string[];
  /** Where images are loaded from; defaults to the live site. */
  assetBase?: string;
  /** Language of the text, for the html element. Defaults to Dutch. */
  lang?: "nl" | "en";
};

export function renderMail(m: MailLayout): string {
  const assets = (m.assetBase ?? siteUrl).replace(/\/$/, "");

  const intro = (m.intro ?? [])
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-family:${font};font-size:16px;line-height:24px;color:${c.muted}">${escapeHtml(p)}</p>`,
    )
    .join("");

  const sectionTitle = (t: string) =>
    `<p style="margin:24px 0 4px;font-family:${font};font-size:13px;line-height:18px;letter-spacing:1px;text-transform:uppercase;font-weight:bold;color:${c.ink}">${escapeHtml(t)}</p>`;

  const steps = m.steps
    ? `${sectionTitle(m.steps.heading)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:8px 0 8px">
${m.steps.items
  .map(
    (st, i) => `<tr>
<td valign="top" width="44" style="padding:10px 12px 10px 0"><div style="width:32px;height:32px;line-height:32px;border-radius:16px;background:${c.navyDeep};color:${c.goldLight};text-align:center;font-family:${font};font-size:14px;font-weight:bold">${i + 1}</div></td>
<td valign="top" style="padding:10px 0;font-family:${font}"><div style="font-size:15px;line-height:20px;font-weight:bold;color:${c.ink}">${escapeHtml(st.title)}</div><div style="margin-top:2px;font-size:14px;line-height:21px;color:${c.muted}">${escapeHtml(st.text)}</div></td>
</tr>`,
  )
  .join("\n")}
</table>`
    : "";

  const contact = m.contact
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;background:${c.mist};border-radius:6px 24px 6px 6px">
<tr><td style="padding:20px 24px">
<p style="margin:0 0 10px;font-family:${font};font-size:15px;line-height:20px;font-weight:bold;color:${c.ink}">${escapeHtml(m.contact.heading)}</p>
${m.contact.lines
  .map(
    (l) =>
      `<p style="margin:0 0 4px;font-family:${font};font-size:14px;line-height:21px;color:${c.muted}">${escapeHtml(l.label)}: ${
        l.href
          ? `<a href="${escapeHtml(l.href)}" style="color:${c.navy};font-weight:bold;text-decoration:none">${escapeHtml(l.value)}</a>`
          : `<span style="color:${c.ink};font-weight:bold">${escapeHtml(l.value)}</span>`
      }</p>`,
  )
  .join("\n")}
</td></tr></table>`
    : "";

  const rows = m.rows?.length
    ? `${m.rowsTitle ? sectionTitle(m.rowsTitle) : ""}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:8px 0 8px">
${m.rows
  .map(
    ([label, value], i) => `<tr>
<td valign="top" width="120" style="padding:12px 16px 12px 0;${i ? `border-top:1px solid ${c.line};` : ""}font-family:${font};font-size:14px;line-height:20px;color:${c.muted}">${escapeHtml(label)}</td>
<td valign="top" style="padding:12px 0;${i ? `border-top:1px solid ${c.line};` : ""}font-family:${font};font-size:15px;line-height:22px;color:${c.ink};font-weight:bold">${escapeHtml(value).replace(/\r?\n/g, "<br>")}</td>
</tr>`,
  )
  .join("\n")}
</table>`
    : "";

  // VML for Outlook, a normal link everywhere else.
  const button = m.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 8px"><tr><td>
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${escapeHtml(m.button.href)}" style="height:48px;v-text-anchor:middle;width:240px" arcsize="12%" stroke="f" fillcolor="${c.gold}"><center style="color:${c.navyDeep};font-family:${font};font-size:16px;font-weight:bold">${escapeHtml(m.button.label)}</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="${escapeHtml(m.button.href)}" style="display:inline-block;background:${c.gold};color:${c.navyDeep};font-family:${font};font-size:16px;font-weight:bold;line-height:48px;padding:0 28px;border-radius:6px;text-decoration:none">${escapeHtml(m.button.label)} &rarr;</a><!--<![endif]-->
</td></tr></table>`
    : "";

  const footer = (m.footer ?? [])
    .map((p) => `<p style="margin:0 0 6px;font-family:${font};font-size:12px;line-height:18px;color:${c.muted}">${escapeHtml(p)}</p>`)
    .join("");

  return `<!doctype html>
<html lang="${m.lang ?? "nl"}" xmlns:v="urn:schemas-microsoft-com:vml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(m.title)}</title>
</head>
<body style="margin:0;padding:0;background:${c.mist};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(m.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.mist}">
<tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">

<!-- header -->
<tr><td style="background:${c.navyDeep};padding:28px 32px 24px;border-radius:6px 32px 0 0">
<img src="${assets}/brand/email-logo.png" width="180" height="44" alt="${escapeHtml(company.name)}" style="display:block;border:0;outline:none;width:180px;height:auto">
<div style="margin-top:8px;font-family:${font};font-size:9px;letter-spacing:1px;text-transform:uppercase;color:${c.goldLight}">Schoonmaakdiensten B.V.</div>
</td></tr>
<tr><td height="4" style="height:4px;line-height:4px;font-size:0;background:${c.gold}">&nbsp;</td></tr>

<!-- body -->
<tr><td style="background:${c.paper};padding:36px 32px 32px;border-radius:0 0 6px 6px">
${m.eyebrow ? `<p style="margin:0 0 8px;font-family:${font};font-size:12px;line-height:16px;letter-spacing:1.5px;text-transform:uppercase;font-weight:bold;color:#8a6420">${escapeHtml(m.eyebrow)}</p>` : ""}
<h1 style="margin:0 0 16px;font-family:${font};font-size:26px;line-height:32px;font-weight:bold;color:${c.ink}">${escapeHtml(m.title)}</h1>
${intro}
${button}
${steps}
${rows}
${contact}
</td></tr>

<!-- footer -->
<tr><td style="padding:24px 32px 8px">
${footer}
<p style="margin:0;font-family:${font};font-size:12px;line-height:18px;color:${c.muted}">${escapeHtml(company.name)} &middot; <a href="${siteUrl}" style="color:${c.navy}">${escapeHtml(siteUrl.replace(/^https?:\/\//, ""))}</a></p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}
