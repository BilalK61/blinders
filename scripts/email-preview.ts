/**
 * Writes example e-mails to emails/ so the design can be checked in a browser.
 * Run: npm run email:preview
 * The logo is embedded, so the files open correctly anywhere (the real
 * e-mails load it from the live site). All names and numbers are examples.
 */
import { mkdirSync, readFileSync, writeFileSync as write } from "node:fs";
import { aanvraagMailContent, bevestigingMailContent, type AanvraagMail } from "@/lib/mail";
import type { Contact } from "@/lib/site";

const assetBase = "../public";
const logo = `data:image/png;base64,${readFileSync("public/brand/email-logo.png").toString("base64")}`;
const save = (file: string, html: string) =>
  write(`emails/${file}`, html.replaceAll(`${assetBase}/brand/email-logo.png`, logo));
mkdirSync("emails", { recursive: true });

const offerte: AanvraagMail = {
  soort: "offerte",
  bedrijf: "Voorbeeld Kantoren B.V.",
  naam: "Sanne de Vries",
  email: "sanne@voorbeeld.nl",
  telefoon: "06 12345678",
  dienst: "Glasbewassing",
  bericht: "Wij zoeken iemand voor de ramen van ons kantoor, twee verdiepingen.\nElke vier weken, liefst op vrijdag.",
};
const terugbellen: AanvraagMail = {
  soort: "terugbellen",
  bedrijf: "Voorbeeld Bouw B.V.",
  naam: "Mark Jansen",
  email: "mark@voorbeeld.nl",
  telefoon: "06 87654321",
  dienst: "Bouw- en opleveringsschoonmaak",
  bericht: null,
};
// As set in /admin/gegevens (the phone number is still the placeholder).
const contact: Contact = {
  phone: "+31 1 23456789",
  email: "info@blindersschoonmaakdienstenbv.nl",
  address: "Lagemorgenlaan 106, 5223 HZ 's-Hertogenbosch",
  region: "Den Bosch en omgeving",
  kvk: "42089206",
  hours: "Vanaf 09.00 tot 17.00 uur",
};

// To Blinders
save("melding-offerte.html", aanvraagMailContent(offerte, assetBase).html);
save("melding-terugbellen.html", aanvraagMailContent(terugbellen, assetBase).html);
// To the customer
save("bevestiging-offerte.html", bevestigingMailContent(offerte, contact, assetBase).html);
save("bevestiging-terugbellen.html", bevestigingMailContent(terugbellen, contact, assetBase).html);

console.log("Wrote 4 e-mails to emails/");
