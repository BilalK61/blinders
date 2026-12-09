"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { SITE_TAG } from "@/lib/content";
import { supabaseWithSession } from "@/lib/supabase";

/** Result shown by the admin forms. */
export type FormState = { ok?: boolean; error?: string } | null;

/** Trimmed string or null when empty; undefined when longer than `max`. */
function field(data: FormData, name: string, max: number): string | null | undefined {
  const value = data.get(name);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > max ? undefined : trimmed;
}

/* ------------------------------------------------------------------ login */

export async function signIn(_prev: FormState, data: FormData): Promise<FormState> {
  const email = field(data, "email", 320);
  const password = typeof data.get("password") === "string" ? (data.get("password") as string) : "";
  if (!email || !password) return { error: "Vul uw e-mailadres en wachtwoord in." };

  const supabase = await supabaseWithSession();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "E-mailadres of wachtwoord klopt niet." };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { error: "Dit account heeft geen toegang tot het beheer." };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await supabaseWithSession();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* --------------------------------------------------------------- contact */

/**
 * A column the code expects doesn't exist yet, so a migration hasn't run:
 * Postgres "undefined column" or PostgREST "column not in schema cache".
 */
const isMissingColumn = (code: string) => code === "42703" || code === "PGRST204";
const migrationMessage = (file: string) =>
  `De database is nog niet bijgewerkt. Voer eerst de migratie ${file} uit in Supabase.`;

export async function saveContact(_prev: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();

  const row = {
    telefoon: field(data, "telefoon", 40),
    email: field(data, "email", 320),
    adres: field(data, "adres", 300),
    werkgebied: field(data, "werkgebied", 200),
    kvk: field(data, "kvk", 20),
    bereikbaar: field(data, "bereikbaar", 200),
    whatsapp: field(data, "whatsapp", 40),
  };
  if (Object.values(row).some((v) => v === undefined)) return { error: "Een van de velden is te lang." };
  if (row.email && !/^\S+@\S+\.\S+$/.test(row.email)) return { error: "Het e-mailadres is niet geldig." };
  if (row.telefoon && row.telefoon.replace(/\D/g, "").length < 9) {
    return { error: "Het telefoonnummer is niet geldig." };
  }
  if (row.whatsapp && row.whatsapp.replace(/\D/g, "").length < 9) {
    return { error: "Het WhatsApp-nummer is niet geldig." };
  }

  const { error } = await supabase
    .from("instellingen")
    .update({ ...row, bijgewerkt_op: new Date().toISOString() })
    .eq("id", 1);
  if (error) {
    console.error("saveContact", error.code, error.message);
    return {
      error: isMissingColumn(error.code)
        ? migrationMessage("20261209000000_offerte_v2_whatsapp.sql")
        : "Opslaan is niet gelukt. Probeer het opnieuw.",
    };
  }
  updateTag(SITE_TAG);
  return { ok: true };
}

/* -------------------------------------------------------------- services */

/** A photo URL is either a file in public/photos or an upload in the "fotos" bucket. */
function isAllowedPhoto(src: string) {
  const bucket = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/fotos/`;
  return /^\/photos\/[\w-]+\.(jpe?g|png|webp)$/.test(src) || (src.startsWith(bucket) && !src.includes(".."));
}

function slugify(title: string) {
  return (
    title
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "dienst"
  );
}

/** One item per line; undefined when there are too many or one is too long. */
function lines(data: FormData, name: string, maxItems: number): string[] | undefined {
  const text = field(data, name, maxItems * 110);
  if (text === undefined) return undefined;
  const items = (text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return items.length > maxItems || items.some((i) => i.length > 100) ? undefined : items;
}

export async function saveService(_prev: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();

  const id = field(data, "id", 60); // empty for a new service
  const row = {
    titel: field(data, "titel", 100),
    titel_en: field(data, "titel_en", 100),
    tekst: field(data, "tekst", 2000),
    tekst_en: field(data, "tekst_en", 2000),
    foto_url: field(data, "foto_url", 500),
    foto_alt: field(data, "foto_alt", 300) ?? "",
    foto_alt_en: field(data, "foto_alt_en", 300),
    zichtbaar: data.get("zichtbaar") === "on",
    beschrijving: field(data, "beschrijving", 5000),
    beschrijving_en: field(data, "beschrijving_en", 5000),
    onderdelen: lines(data, "onderdelen", 12),
    onderdelen_en: lines(data, "onderdelen_en", 12),
    voordelen: lines(data, "voordelen", 8),
    voordelen_en: lines(data, "voordelen_en", 8),
    seo_titel: field(data, "seo_titel", 70),
    seo_titel_en: field(data, "seo_titel_en", 70),
    seo_omschrijving: field(data, "seo_omschrijving", 160),
    seo_omschrijving_en: field(data, "seo_omschrijving_en", 160),
  };
  const slugInput = field(data, "slug_en", 60);

  if (!row.titel) return { error: row.titel === undefined ? "De titel is te lang." : "Vul een titel in." };
  if (!row.tekst) return { error: row.tekst === undefined ? "De tekst is te lang." : "Vul een tekst in." };
  if (!row.foto_url || !isAllowedPhoto(row.foto_url)) return { error: "Kies een foto." };
  if (row.onderdelen === undefined || row.onderdelen_en === undefined) {
    return { error: "Maximaal 12 werkzaamheden van elk hoogstens 100 tekens." };
  }
  if (row.voordelen === undefined || row.voordelen_en === undefined) {
    return { error: "Maximaal 8 voordelen van elk hoogstens 100 tekens." };
  }
  if (Object.values(row).some((v) => v === undefined) || slugInput === undefined) {
    return { error: "Een van de velden is te lang." };
  }
  // English address: typed in, else made from the English (or Dutch) title.
  const slug_en = slugify(slugInput ?? row.titel_en ?? row.titel);

  const { data: existing, error: listError } = await supabase.from("diensten").select("*");
  if (listError) return { error: "Opslaan is niet gelukt. Probeer het opnieuw." };
  const taken = existing.filter((d) => d.id !== id).map((d) => (d.slug_en as string | null) ?? (d.id as string));
  if (taken.includes(slug_en)) return { error: `Het Engelse adres "${slug_en}" wordt al door een andere dienst gebruikt.` };

  if (id) {
    const { error } = await supabase.from("diensten").update({ ...row, slug_en }).eq("id", id);
    if (error) {
      console.error("saveService update", error.code, error.message);
      return { error: isMissingColumn(error.code) ? migrationMessage("20261208000000_categorieen_meertalig.sql") : "Opslaan is niet gelukt. Probeer het opnieuw." };
    }
    updateTag(SITE_TAG);
    return { ok: true };
  }

  const ids = new Set(existing.map((d) => d.id as string));
  const base = slugify(row.titel);
  let newId = base;
  for (let n = 2; ids.has(newId); n++) newId = `${base}-${n}`;
  const volgorde = Math.max(0, ...existing.map((d) => d.volgorde as number)) + 1;

  const { error } = await supabase.from("diensten").insert({ id: newId, slug_en, volgorde, ...row });
  if (error) {
    console.error("saveService insert", error.code, error.message);
    return { error: isMissingColumn(error.code) ? migrationMessage("20261208000000_categorieen_meertalig.sql") : "Opslaan is niet gelukt. Probeer het opnieuw." };
  }
  updateTag(SITE_TAG);
  redirect("/admin/diensten");
}

export async function deleteService(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("diensten").delete().eq("id", id);
  if (error) console.error("deleteService", error.code, error.message);
  updateTag(SITE_TAG);
  redirect("/admin/diensten");
}

export async function moveService(id: string, direction: "up" | "down") {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("diensten").select("id").order("volgorde").order("titel");
  if (error) return;

  const order = data.map((d) => d.id as string);
  const from = order.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= order.length) return;
  [order[from], order[to]] = [order[to], order[from]];

  await Promise.all(order.map((dienstId, i) => supabase.from("diensten").update({ volgorde: i + 1 }).eq("id", dienstId)));
  updateTag(SITE_TAG);
}

export async function setServiceVisible(id: string, zichtbaar: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("diensten").update({ zichtbaar }).eq("id", id);
  if (error) console.error("setServiceVisible", error.code, error.message);
  updateTag(SITE_TAG);
}

/* -------------------------------------------------------------- requests */

export async function setRequestHandled(id: string, afgehandeld: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("aanvragen").update({ afgehandeld }).eq("id", id);
  if (error) console.error("setRequestHandled", error.code, error.message);
  revalidatePath("/admin");
}

export async function deleteRequest(id: string) {
  const { supabase } = await requireAdmin();
  const { data: deleted, error } = await supabase.from("aanvragen").delete().eq("id", id).select("fotos");
  if (error) console.error("deleteRequest", error.code, error.message);
  // The photos go with the request (private bucket, see 20261209000000_offerte_v2_whatsapp.sql).
  const paths = (deleted ?? []).flatMap((r: { fotos?: string[] | null }) => r.fotos ?? []);
  if (paths.length) {
    const { error: removeError } = await supabase.storage.from("aanvraag-fotos").remove(paths);
    if (removeError) console.error("deleteRequest: photos", removeError.message);
  }
  revalidatePath("/admin");
}
