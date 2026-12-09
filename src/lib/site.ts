import { localePath, type Locale } from "./i18n";

/**
 * Fixed facts and the defaults for the editable content. Contact details and
 * services are edited in the admin panel (/admin) and stored in Supabase; the
 * values here are only used when Supabase can't be reached.
 */
export const company = {
  name: "Blinders Schoonmaakdiensten BV",
  shortName: "Blinders",
};

/**
 * Public address of the site, used for canonical URLs, the sitemap and share
 * previews. Set NEXT_PUBLIC_SITE_URL in Vercel to the real domain.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://blindersschoonmaakdienstenbv.nl").replace(/\/$/, "");

/** Contact details. `null` renders as a visible [PLACEHOLDER] on the site. */
export type Contact = {
  phone: string | null;
  email: string | null;
  address: string | null;
  region: string | null;
  kvk: string | null;
  hours: string | null;
  /** WhatsApp Business number; null hides the WhatsApp button. */
  whatsapp: string | null;
};

export const defaultContact: Contact = {
  phone: "+31 1 23456789",
  email: "info@blindersschoonmaakdienstenbv.nl",
  address: "Eindhoven",
  region: "Eindhoven",
  kvk: "6161",
  hours: "Vanaf 09.00 uur",
  whatsapp: null,
};

export type Photo = { src: string; alt: string };

/**
 * Photos in public/photos/ are Unsplash photos (Unsplash License: free to use,
 * no credit required); the source of each is noted for reference. Service
 * photos can be replaced in the admin panel.
 */
// Unsplash, Priscilla Du Preez: https://unsplash.com/photos/BuDD1HGco-4
export const heroPhoto: Photo = {
  src: "/photos/hero.jpg",
  alt: "Glazenwassers op een hoogwerker reinigen een glazen gevel",
};

/** A service (main category) in one language. */
export type Service = {
  /** Dutch URL slug; also the key in the database. */
  id: string;
  /** URL slug per language: /diensten/<nl>, /en/services/<en>. */
  slugs: Record<Locale, string>;
  title: string;
  /** Dutch title: the value stored with a request from the forms. */
  formValue: string;
  text: string;
  /** "Werkzaamheden": list on the service page. */
  points: string[];
  /** "Voordelen": list on the service page. */
  benefits: string[];
  /** Longer text for the service page; paragraphs separated by a blank line. */
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  photo: Photo;
};

/**
 * Old service URLs (before the four categories of 8 Dec 2026) and the
 * category they now belong to; their pages redirect there.
 */
export const legacyServiceSlugs: Record<string, string> = {
  "algemene-schoonmaak": "schoonmaak",
  glasbewassing: "schoonmaak",
  "bouw-en-opleveringsschoonmaak": "specialistische-reiniging",
  "gevel-en-hogedrukreiniging": "hogedrukreiniging",
};

/** Form choices besides the services (Dutch values, as stored). */
export const otherServiceOptions = ["Anders", "Iets anders"];

/**
 * "How often?" in the quote form: the stored Dutch values. The labels are in
 * the dictionaries (form.frequencies), in the same order.
 */
export const frequencyOptions = [
  "Eenmalig",
  "Dagelijks",
  "Meerdere keren per week",
  "Wekelijks",
  "Om de week",
  "Maandelijks",
  "In overleg",
] as const;

/** Most photos a visitor can send with a quote request. */
export const maxQuotePhotos = 6;

/**
 * Photos of the sector cards on the homepage, in the order of the sector
 * texts in the dictionaries. For now these are the service photos.
 */
export const sectorPhotos = [
  "/photos/algemeen.jpg",
  "/photos/bouw.jpg",
  "/photos/glas.jpg",
  "/photos/hero.jpg",
  "/photos/specialistisch.jpg",
  "/photos/gevel.jpg",
];

/** Public URL of a service page, e.g. /diensten/schoonmaak or /en/services/cleaning. */
export const servicePath = (lang: Locale, service: Pick<Service, "slugs">) =>
  localePath(lang, `/diensten/${service.slugs[lang]}`);

/** "+31 6 1234" → "tel:+316 1234" without spaces. */
export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;

/**
 * WhatsApp chat link (wa.me wants the international number in digits only).
 * Dutch numbers written as 06… or 0031… become 316….
 */
export function whatsappHref(number: string, text?: string) {
  let digits = number.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `31${digits.slice(1)}`;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
