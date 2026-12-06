import { cacheLife, cacheTag } from "next/cache";
import { defaultContact, defaultServices, type Contact, type Service } from "./site";
import { supabaseServer } from "./supabase";

/** Cache tag of the site content; admin actions call updateTag(SITE_TAG). */
export const SITE_TAG = "site";

export type DienstRow = {
  id: string;
  titel: string;
  tekst: string;
  foto_url: string;
  foto_alt: string;
  volgorde: number;
  zichtbaar: boolean;
  /** Added by migration 20261207000000; missing until it has run. */
  onderdelen?: string[] | null;
  beschrijving?: string | null;
};

export type InstellingenRow = {
  telefoon: string | null;
  email: string | null;
  adres: string | null;
  werkgebied: string | null;
  kvk: string | null;
  bereikbaar: string | null;
};

export const toService = (d: DienstRow): Service => ({
  id: d.id,
  title: d.titel,
  text: d.tekst,
  points: d.onderdelen ?? [],
  description: d.beschrijving ?? null,
  photo: { src: d.foto_url, alt: d.foto_alt },
});

export const toContact = (i: InstellingenRow): Contact => ({
  phone: i.telefoon,
  email: i.email,
  address: i.adres,
  region: i.werkgebied,
  kvk: i.kvk,
  hours: i.bereikbaar,
});

/**
 * Contact details and visible services from Supabase, cached until an admin
 * changes them (and at most a few hours). Falls back to the defaults in
 * site.ts when Supabase can't be reached.
 */
export async function getSiteContent(): Promise<{ contact: Contact; services: Service[] }> {
  "use cache";
  cacheTag(SITE_TAG);
  cacheLife("hours");

  const supabase = supabaseServer();
  if (!supabase) return { contact: defaultContact, services: defaultServices };

  const [inst, dien] = await Promise.all([
    supabase.from("instellingen").select("telefoon, email, adres, werkgebied, kvk, bereikbaar").eq("id", 1).maybeSingle(),
    supabase.from("diensten").select("*").eq("zichtbaar", true).order("volgorde").order("titel"),
  ]);
  if (inst.error) console.error("getSiteContent: instellingen", inst.error.code, inst.error.message);
  if (dien.error) console.error("getSiteContent: diensten", dien.error.code, dien.error.message);

  return {
    contact: inst.data ? toContact(inst.data as InstellingenRow) : defaultContact,
    services: dien.data && !dien.error ? (dien.data as DienstRow[]).map(toService) : defaultServices,
  };
}
