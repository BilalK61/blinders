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
};

export const defaultContact: Contact = {
  phone: "+31 1 23456789",
  email: "info@blindersschoonmaakdienstenbv.nl",
  address: "Eindhoven",
  region: "Eindhoven",
  kvk: "6161",
  hours: "Vanaf 09.00 uur",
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

/** A service; `id` is also its URL: /diensten/<id>. */
export type Service = {
  id: string;
  title: string;
  text: string;
  /** Sub-items shown as a list on the service page. */
  points: string[];
  /** Longer text for the service page; paragraphs separated by a blank line. */
  description: string | null;
  photo: Photo;
};

export const defaultServices: Service[] = [
  {
    id: "algemene-schoonmaak",
    title: "Algemene schoonmaak",
    text: "Schoonmaak van kantoren, bedrijfspanden en gemeenschappelijke ruimtes.",
    points: ["Kantoren", "Bedrijfspanden", "Gemeenschappelijke ruimtes"],
    description: null,
    // Unsplash, Towfiqu barbhuiya: https://unsplash.com/photos/-9gPKrsbGmc
    photo: { src: "/photos/algemeen.jpg", alt: "Handen in handschoenen reinigen een bureau met spray en doek" },
  },
  {
    id: "glasbewassing",
    title: "Glasbewassing",
    text: "Professionele reiniging van binnen- en buitenramen en gevelglas, ook met osmosesysteem.",
    points: ["Binnen en buiten", "Gevelglas", "Osmosesysteem"],
    description: null,
    // Unsplash, Josh Marty: https://unsplash.com/photos/mg29fmIYng0
    photo: { src: "/photos/glas.jpg", alt: "Glazenwasser reinigt een winkelruit met een wisser" },
  },
  {
    id: "bouw-en-opleveringsschoonmaak",
    title: "Bouw- en opleveringsschoonmaak",
    text: "Nieuwbouw, renovatieprojecten en bouwplaatsen schoon en klaar voor oplevering.",
    points: ["Nieuwbouw", "Renovatie", "Bouwplaatsen"],
    description: null,
    // Unsplash, Stefan Lehner: https://unsplash.com/photos/biRt6RXejuk
    photo: { src: "/photos/bouw.jpg", alt: "Ruimte tijdens een renovatie met bouwpuin en stempels" },
  },
  {
    id: "gevel-en-hogedrukreiniging",
    title: "Gevel- en hogedrukreiniging",
    text: "Reiniging van gevels, bedrijfsterreinen en bestrating.",
    points: ["Gevels", "Bedrijfsterreinen", "Vloeren en bestrating"],
    description: null,
    // Unsplash, The Graphic Space: https://unsplash.com/photos/PkkT4fOlh94
    photo: { src: "/photos/gevel.jpg", alt: "Medewerker reinigt bestrating met een hogedruk-oppervlaktereiniger" },
  },
  {
    id: "specialistische-reiniging",
    title: "Specialistische reiniging",
    text: "Vloeronderhoud, industriële reiniging en dieptereiniging van hygiëneruimtes.",
    points: ["Vloeronderhoud", "Industriële reiniging", "Hygiëneruimtes"],
    description: null,
    // Unsplash, Markus Kammermann: https://unsplash.com/photos/p5NKub2JdgM
    photo: { src: "/photos/specialistisch.jpg", alt: "Harde borstel op een betonvloer" },
  },
];

/** Choices in the forms besides the services. */
export const otherServiceOptions = ["Anders", "Iets anders"];

/** Main menu. "Diensten" gets a dropdown with the services. */
export const nav = [
  { href: "/", label: "Home" },
  { href: "/#over-ons", label: "Over ons" },
  { href: "/#diensten", label: "Diensten" },
  { href: "/#werkwijze", label: "Werkwijze" },
  { href: "/#contact", label: "Contact" },
];

/**
 * Who Blinders works for, shown as photo cards on the homepage. The photos
 * are the service photos for now; replace them when there are real ones.
 */
export type Sector = { title: string; photo: Photo };

export const sectors: Sector[] = [
  {
    title: "Kantoren",
    photo: { src: "/photos/algemeen.jpg", alt: "Handen in handschoenen reinigen een bureau" },
  },
  {
    title: "Bouw en renovatie",
    photo: { src: "/photos/bouw.jpg", alt: "Ruimte tijdens een renovatie met bouwpuin en stempels" },
  },
  {
    title: "Winkels en horeca",
    photo: { src: "/photos/glas.jpg", alt: "Glazenwasser reinigt een winkelruit met een wisser" },
  },
  {
    title: "VvE's en vastgoed",
    photo: { src: "/photos/hero.jpg", alt: "Glazenwassers op een hoogwerker reinigen een glazen gevel" },
  },
  {
    title: "Industrie en opslag",
    photo: { src: "/photos/specialistisch.jpg", alt: "Harde borstel op een betonvloer" },
  },
  {
    title: "Bedrijfsterreinen",
    photo: { src: "/photos/gevel.jpg", alt: "Medewerker reinigt bestrating met een hogedrukreiniger" },
  },
];

export const steps = [
  {
    title: "Offerte aanvragen",
    text: "Vul het formulier in of bel ons. Vertel wat er schoongemaakt moet worden en hoe vaak.",
  },
  {
    title: "Offerte op maat",
    text: "We bespreken wat er moet gebeuren en sturen u een offerte voor uw situatie.",
  },
  {
    title: "Uitvoering",
    text: "Na uw akkoord plannen we het werk in en gaan we op het afgesproken moment aan de slag.",
  },
];

/** URL of a service page, e.g. /diensten/glasbewassing. */
export const servicePath = (id: string) => `/diensten/${id}`;

/** "+31 6 1234" → "tel:+316 1234" without spaces. */
export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
