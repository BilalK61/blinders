/**
 * Writes example e-mails to emails/ so the design can be checked in a browser.
 * Run: npm run email:preview
 * The logo is embedded, so the files open correctly anywhere (the real
 * e-mails load it from the live site).
 */
import { mkdirSync, readFileSync, writeFileSync as write } from "node:fs";
import { aanvraagMailContent } from "@/lib/mail";
import { renderMail } from "@/lib/mail-template";

const assetBase = "../public";
const logo = `data:image/png;base64,${readFileSync("public/brand/email-logo.png").toString("base64")}`;
const writeFileSync = (file: string, html: string) =>
  write(file, html.replaceAll(`${assetBase}/brand/email-logo.png`, logo));
mkdirSync("emails", { recursive: true });

const offerte = aanvraagMailContent(
  {
    soort: "offerte",
    bedrijf: "Voorbeeld Kantoren B.V.",
    naam: "Sanne de Vries",
    email: "sanne@voorbeeld.nl",
    telefoon: "06 12345678",
    dienst: "Glasbewassing",
    bericht: "Wij zoeken iemand voor de ramen van ons kantoor, twee verdiepingen.\nElke vier weken, liefst op vrijdag.",
  },
  assetBase,
);
writeFileSync("emails/melding-offerte.html", offerte.html);

const terugbellen = aanvraagMailContent(
  {
    soort: "terugbellen",
    bedrijf: "Voorbeeld Bouw B.V.",
    naam: "Mark Jansen",
    email: null,
    telefoon: "06 87654321",
    dienst: "Bouw- en opleveringsschoonmaak",
    bericht: null,
  },
  assetBase,
);
writeFileSync("emails/melding-terugbellen.html", terugbellen.html);

// Design sample for a possible confirmation to the customer (not sent yet).
writeFileSync(
  "emails/voorbeeld-bevestiging-klant.html",
  renderMail({
    preheader: "We hebben uw aanvraag ontvangen en nemen snel contact met u op.",
    eyebrow: "Aanvraag ontvangen",
    title: "Bedankt voor uw aanvraag",
    intro: [
      "Beste Sanne,",
      "We hebben uw aanvraag voor glasbewassing ontvangen. We bekijken wat er nodig is en nemen contact met u op om de details te bespreken. Daarna ontvangt u een vrijblijvende offerte.",
      "Heeft u nog een vraag of wilt u iets aanvullen? Beantwoord dan deze e-mail.",
    ],
    rows: [
      ["Dienst", "Glasbewassing"],
      ["Bedrijf", "Voorbeeld Kantoren B.V."],
      ["Uw bericht", "Wij zoeken iemand voor de ramen van ons kantoor, twee verdiepingen."],
    ],
    button: { label: "Bekijk onze diensten", href: "https://blindersschoonmaakdienstenbv.nl/#diensten" },
    footer: ["U ontvangt deze e-mail omdat u een aanvraag deed op onze website."],
    assetBase,
  }),
);

console.log("Wrote emails/melding-offerte.html, emails/melding-terugbellen.html, emails/voorbeeld-bevestiging-klant.html");
