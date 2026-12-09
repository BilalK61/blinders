import type { Dictionary } from "./dictionaries";
import { homePath, type Locale } from "./i18n";

export type NavItem = { key: "home" | "about" | "services" | "process" | "contact"; href: string; label: string };

/** Main menu of a language. "services" gets the services dropdown. */
export function navItems(lang: Locale, t: Dictionary): NavItem[] {
  const home = homePath(lang);
  const section = (id: string) => sectionHref(lang, id);
  return [
    { key: "home", href: home, label: t.nav.home },
    { key: "about", href: section("over-ons"), label: t.nav.about },
    { key: "services", href: section("diensten"), label: t.nav.services },
    { key: "process", href: section("werkwijze"), label: t.nav.process },
    { key: "contact", href: section("contact"), label: t.nav.contact },
  ];
}

/** Link to a section of the homepage: sectionHref("nl", "contact") → "/#contact", "en" → "/en#contact". */
export const sectionHref = (lang: Locale, id: string) => `${homePath(lang)}#${id}`;
