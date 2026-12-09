import type { Locale } from "@/lib/i18n";
import { en } from "./en";
import { nl, type Dictionary } from "./nl";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { nl, en };

export const getDictionary = (lang: Locale): Dictionary => dictionaries[lang];

export { fill } from "@/lib/fill";
