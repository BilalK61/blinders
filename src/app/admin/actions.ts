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

export async function saveContact(_prev: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();

  const row = {
    telefoon: field(data, "telefoon", 40),
    email: field(data, "email", 320),
    adres: field(data, "adres", 300),
    werkgebied: field(data, "werkgebied", 200),
    kvk: field(data, "kvk", 20),
    bereikbaar: field(data, "bereikbaar", 200),
  };
  if (Object.values(row).some((v) => v === undefined)) return { error: "Een van de velden is te lang." };
  if (row.email && !/^\S+@\S+\.\S+$/.test(row.email)) return { error: "Het e-mailadres is niet geldig." };
  if (row.telefoon && row.telefoon.replace(/\D/g, "").length < 9) {
    return { error: "Het telefoonnummer is niet geldig." };
  }

  const { error } = await supabase
    .from("instellingen")
    .update({ ...row, bijgewerkt_op: new Date().toISOString() })
    .eq("id", 1);
  if (error) {
    console.error("saveContact", error.code, error.message);
    return { error: "Opslaan is niet gelukt. Probeer het opnieuw." };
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

export async function saveService(_prev: FormState, data: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();

  const id = field(data, "id", 60); // empty for a new service
  const titel = field(data, "titel", 100);
  const tekst = field(data, "tekst", 2000);
  const foto_url = field(data, "foto_url", 500);
  const foto_alt = field(data, "foto_alt", 300) ?? "";
  const zichtbaar = data.get("zichtbaar") === "on";
  const beschrijving = field(data, "beschrijving", 5000);
  const onderdelenText = field(data, "onderdelen", 2000);
  const onderdelen = (onderdelenText ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!titel) return { error: titel === undefined ? "De titel is te lang." : "Vul een titel in." };
  if (!tekst) return { error: tekst === undefined ? "De tekst is te lang." : "Vul een tekst in." };
  if (!foto_url || !isAllowedPhoto(foto_url)) return { error: "Kies een foto." };
  if (foto_alt === undefined) return { error: "De fotobeschrijving is te lang." };
  if (beschrijving === undefined) return { error: "De uitgebreide beschrijving is te lang." };
  if (onderdelenText === undefined || onderdelen.length > 12 || onderdelen.some((o) => o.length > 100)) {
    return { error: "Maximaal 12 onderdelen van elk hoogstens 100 tekens." };
  }

  if (id) {
    const { error } = await supabase
      .from("diensten")
      .update({ titel, tekst, foto_url, foto_alt, zichtbaar, onderdelen, beschrijving })
      .eq("id", id);
    if (error) {
      console.error("saveService update", error.code, error.message);
      return { error: "Opslaan is niet gelukt. Probeer het opnieuw." };
    }
    updateTag(SITE_TAG);
    return { ok: true };
  }

  const { data: existing, error: listError } = await supabase.from("diensten").select("id, volgorde");
  if (listError) return { error: "Opslaan is niet gelukt. Probeer het opnieuw." };
  const ids = new Set(existing.map((d) => d.id as string));
  const base = slugify(titel);
  let newId = base;
  for (let n = 2; ids.has(newId); n++) newId = `${base}-${n}`;
  const volgorde = Math.max(0, ...existing.map((d) => d.volgorde as number)) + 1;

  const { error } = await supabase
    .from("diensten")
    .insert({ id: newId, titel, tekst, foto_url, foto_alt, zichtbaar, volgorde, onderdelen, beschrijving });
  if (error) {
    console.error("saveService insert", error.code, error.message);
    return { error: "Opslaan is niet gelukt. Probeer het opnieuw." };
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
  const { error } = await supabase.from("aanvragen").delete().eq("id", id);
  if (error) console.error("deleteRequest", error.code, error.message);
  revalidatePath("/admin");
}
