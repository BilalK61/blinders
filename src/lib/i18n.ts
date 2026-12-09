/**
 * Languages and URLs. Dutch is the default and lives at the root (/diensten/…),
 * English under /en with English path segments (/en/services/…).
 *
 * Internally every page lives under app/[lang]/ with the Dutch segment names;
 * src/proxy.ts rewrites the public URLs to those internal ones.
 */
export const locales = ["nl", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "nl";

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Open Graph locale per language. */
export const ogLocale: Record<Locale, string> = { nl: "nl_NL", en: "en_GB" };

/** Path segments that differ per language: internal (Dutch) name → English. */
export const segmentsEn: Record<string, string> = {
  diensten: "services",
};
const segmentsNl = Object.fromEntries(Object.entries(segmentsEn).map(([nl, en]) => [en, nl]));

/** English segment → internal Dutch one (for the proxy). Unknown segments stay as they are. */
export const internalSegment = (segment: string) => segmentsNl[segment] ?? segment;

/** Whether `segment` is the Dutch name of a segment that has an English name. */
export const isDutchOnlySegment = (segment: string) => segment in segmentsEn && segmentsEn[segment] !== segment;

/**
 * Public URL of an internal path in a language.
 * localePath("en", "/diensten/cleaning") → "/en/services/cleaning";
 * localePath("nl", "/#contact") → "/#contact".
 */
export function localePath(lang: Locale, path: string): string {
  if (lang === defaultLocale) return path;
  const [pathname, hash = ""] = path.split("#");
  const translated = pathname
    .split("/")
    .map((s) => segmentsEn[s] ?? s)
    .join("/");
  const base = translated === "/" ? "/en" : `/en${translated}`;
  return hash ? `${base}#${hash}` : base;
}

/**
 * Canonical URL and hreflang links of a page for its metadata. `path` is the
 * internal path, or one per language when the slug differs.
 */
export function alternates(lang: Locale, path: string | Record<Locale, string>) {
  const paths = typeof path === "string" ? { nl: path, en: path } : path;
  const nl = localePath("nl", paths.nl);
  return {
    canonical: localePath(lang, paths[lang]),
    languages: { nl, en: localePath("en", paths.en), "x-default": nl },
  };
}

/** Homepage of a language: "/" or "/en". */
export const homePath = (lang: Locale) => (lang === defaultLocale ? "/" : "/en");

/** Language of a public pathname. */
export const localeOf = (pathname: string): Locale =>
  pathname === "/en" || pathname.startsWith("/en/") ? "en" : "nl";

/**
 * The same page in the other language. `slugs` are the service slugs per
 * language, to translate /diensten/schoonmaak ↔ /en/services/cleaning.
 */
export function switchLanguagePath(pathname: string, slugs: Record<Locale, string>[]): string {
  const from = localeOf(pathname);
  const to: Locale = from === "nl" ? "en" : "nl";
  const parts = pathname.split("/").filter(Boolean);
  const internal = (from === "en" ? parts.slice(1) : parts).map(internalSegment);
  if (internal[0] === "diensten" && internal[1]) {
    const match = slugs.find((s) => s[from] === internal[1]);
    if (match) internal[1] = match[to];
  }
  return localePath(to, `/${internal.join("/")}`);
}
