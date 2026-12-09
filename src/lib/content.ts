import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "./i18n";
import { defaultContact, type Contact, type Service } from "./site";
import { supabaseServer } from "./supabase";

/** Cache tag of the site content; admin actions call updateTag(SITE_TAG). */
export const SITE_TAG = "site";

/** A row of public.diensten. Columns marked optional are added by later migrations. */
export type DienstRow = {
  id: string;
  titel: string;
  tekst: string;
  foto_url: string;
  foto_alt: string;
  volgorde: number;
  zichtbaar: boolean;
  /** 20261207000000 */
  onderdelen?: string[] | null;
  beschrijving?: string | null;
  /** 20261208000000 */
  slug_en?: string | null;
  titel_en?: string | null;
  tekst_en?: string | null;
  beschrijving_en?: string | null;
  onderdelen_en?: string[] | null;
  voordelen?: string[] | null;
  voordelen_en?: string[] | null;
  foto_alt_en?: string | null;
  seo_titel?: string | null;
  seo_titel_en?: string | null;
  seo_omschrijving?: string | null;
  seo_omschrijving_en?: string | null;
};

export type InstellingenRow = {
  telefoon: string | null;
  email: string | null;
  adres: string | null;
  werkgebied: string | null;
  kvk: string | null;
  bereikbaar: string | null;
  /** Added in 20261209000000_offerte_v2_whatsapp.sql. */
  whatsapp?: string | null;
};

/** English value, or the Dutch one while there is no translation. */
const pick = <T,>(lang: Locale, nl: T, en: T | null | undefined): T =>
  lang === "en" && en != null && (!Array.isArray(en) || en.length > 0) && en !== "" ? en : nl;

export const toService = (d: DienstRow, lang: Locale): Service => ({
  id: d.id,
  slugs: { nl: d.id, en: d.slug_en || d.id },
  title: pick(lang, d.titel, d.titel_en),
  formValue: d.titel,
  text: pick(lang, d.tekst, d.tekst_en),
  points: pick(lang, d.onderdelen ?? [], d.onderdelen_en),
  benefits: pick(lang, d.voordelen ?? [], d.voordelen_en),
  description: pick(lang, d.beschrijving ?? null, d.beschrijving_en),
  seoTitle: pick(lang, d.seo_titel ?? null, d.seo_titel_en),
  seoDescription: pick(lang, d.seo_omschrijving ?? null, d.seo_omschrijving_en),
  photo: { src: d.foto_url, alt: pick(lang, d.foto_alt, d.foto_alt_en) },
});

export const toContact = (i: InstellingenRow): Contact => ({
  phone: i.telefoon,
  email: i.email,
  address: i.adres,
  region: i.werkgebied,
  kvk: i.kvk,
  hours: i.bereikbaar,
  whatsapp: i.whatsapp ?? null,
});

/**
 * The four main categories, used when Supabase can't be reached. Same content
 * as supabase/migrations/20261208000000_categorieen_meertalig.sql.
 */
export const defaultDienstRows: DienstRow[] = [
  {
    id: "schoonmaak",
    slug_en: "cleaning",
    volgorde: 1,
    zichtbaar: true,
    foto_url: "/photos/algemeen.jpg",
    titel: "Schoonmaak",
    titel_en: "Cleaning",
    tekst: "Dagelijkse en periodieke schoonmaak van kantoren, bedrijfspanden en gemeenschappelijke ruimtes.",
    tekst_en: "Daily and periodic cleaning of offices, business premises and shared areas.",
    foto_alt: "Handen in handschoenen reinigen een bureau met spray en doek",
    foto_alt_en: "Gloved hands cleaning a desk with spray and a cloth",
    onderdelen: [
      "Kantoren en werkplekken",
      "Sanitair en pantry's",
      "Entrees, gangen en trappenhuizen",
      "Gemeenschappelijke ruimtes",
      "Glasbewassing binnen en buiten",
    ],
    onderdelen_en: [
      "Offices and workstations",
      "Washrooms and pantries",
      "Entrances, corridors and stairwells",
      "Shared areas",
      "Window cleaning inside and out",
    ],
    voordelen: [
      "Een schoonmaakschema dat past bij uw pand en werktijden",
      "Ook 's avonds of in het weekend mogelijk",
      "Eén vast aanspreekpunt voor al het werk",
    ],
    voordelen_en: [
      "A cleaning schedule that fits your building and working hours",
      "Evenings or weekends are possible too",
      "One fixed point of contact for all the work",
    ],
  },
  {
    id: "hogedrukreiniging",
    slug_en: "high-pressure-cleaning",
    volgorde: 2,
    zichtbaar: true,
    foto_url: "/photos/gevel.jpg",
    titel: "Hogedrukreiniging",
    titel_en: "High-pressure cleaning",
    tekst: "Reiniging van gevels, bedrijfsterreinen, bestrating en andere buitenoppervlakken.",
    tekst_en: "Cleaning of facades, business sites, paving and other outdoor surfaces.",
    foto_alt: "Medewerker reinigt bestrating met een hogedruk-oppervlaktereiniger",
    foto_alt_en: "Worker cleaning paving with a high-pressure surface cleaner",
    onderdelen: ["Gevels", "Bedrijfsterreinen en parkeerplaatsen", "Bestrating en looproutes", "Laad- en losplaatsen"],
    onderdelen_en: ["Facades", "Business sites and car parks", "Paving and walkways", "Loading bays"],
    voordelen: [
      "Werkwijze afgestemd op het materiaal",
      "Geschikt voor grote oppervlakken",
      "Te combineren met de vaste schoonmaak",
    ],
    voordelen_en: [
      "Method suited to the material",
      "Suitable for large surfaces",
      "Can be combined with regular cleaning",
    ],
  },
  {
    id: "specialistische-reiniging",
    slug_en: "specialist-cleaning",
    volgorde: 3,
    zichtbaar: true,
    foto_url: "/photos/bouw.jpg",
    titel: "Specialistische reiniging",
    titel_en: "Specialist cleaning",
    tekst: "Bouw- en opleveringsschoonmaak, industriële reiniging en dieptereiniging.",
    tekst_en: "Construction and handover cleaning, industrial cleaning and deep cleaning.",
    foto_alt: "Ruimte tijdens een renovatie met bouwpuin en stempels",
    foto_alt_en: "Room during a renovation with building debris and props",
    onderdelen: ["Bouw- en opleveringsschoonmaak", "Industriële reiniging", "Dieptereiniging van hygiëneruimtes"],
    onderdelen_en: ["Construction and handover cleaning", "Industrial cleaning", "Deep cleaning of hygiene areas"],
    voordelen: ["Werk dat in één keer goed moet", "Planning afgestemd op uw project"],
    voordelen_en: ["Work that has to be right in one go", "Scheduling that fits your project"],
  },
  {
    id: "vloeronderhoud",
    slug_en: "floor-maintenance",
    volgorde: 4,
    zichtbaar: true,
    foto_url: "/photos/specialistisch.jpg",
    titel: "Vloeronderhoud",
    titel_en: "Floor maintenance",
    tekst: "Machinaal reinigen en periodiek onderhoud van harde vloeren in bedrijfspanden.",
    tekst_en: "Machine cleaning and periodic maintenance of hard floors in business premises.",
    foto_alt: "Harde borstel op een betonvloer",
    foto_alt_en: "Stiff brush on a concrete floor",
    onderdelen: ["Machinaal schrobben", "Periodiek vloeronderhoud", "Betonvloeren, tegels en kunststofvloeren"],
    onderdelen_en: ["Machine scrubbing", "Periodic floor maintenance", "Concrete, tiled and vinyl floors"],
    voordelen: ["Professionele machines en middelen", "Onderhoud volgens een vast schema"],
    voordelen_en: ["Professional machines and products", "Maintenance on a fixed schedule"],
  },
];

/**
 * Contact details and visible service rows from Supabase, cached until an
 * admin changes them (and at most a few hours). Falls back to the defaults
 * when Supabase can't be reached.
 */
async function getContentRows(): Promise<{ contact: Contact; rows: DienstRow[] }> {
  "use cache";
  cacheTag(SITE_TAG);
  cacheLife("hours");

  const supabase = supabaseServer();
  if (!supabase) return { contact: defaultContact, rows: defaultDienstRows };

  const [inst, dien] = await Promise.all([
    supabase.from("instellingen").select("*").eq("id", 1).maybeSingle(),
    supabase.from("diensten").select("*").eq("zichtbaar", true).order("volgorde").order("titel"),
  ]);
  if (inst.error) console.error("getContentRows: instellingen", inst.error.code, inst.error.message);
  if (dien.error) console.error("getContentRows: diensten", dien.error.code, dien.error.message);

  return {
    contact: inst.data ? toContact(inst.data as InstellingenRow) : defaultContact,
    rows: dien.data && !dien.error ? (dien.data as DienstRow[]) : defaultDienstRows,
  };
}

/** Contact details and the visible services in a language. */
export async function getSiteContent(lang: Locale): Promise<{ contact: Contact; services: Service[] }> {
  const { contact, rows } = await getContentRows();
  return { contact, services: rows.map((r) => toService(r, lang)) };
}
