"use server";

import { getSiteContent } from "@/lib/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { sendAanvraagMail, sendBevestigingMail, type AanvraagMail } from "@/lib/mail";
import { frequencyOptions, maxQuotePhotos, otherServiceOptions } from "@/lib/site";
import { supabaseServer } from "@/lib/supabase";

export type SubmitResult = { ok: true } | { ok: false; error: "invalid" | "failed" };

/** Private bucket for the photos (see 20261209000000_offerte_v2_whatsapp.sql). */
const PHOTO_BUCKET = "aanvraag-fotos";
/** Per photo, after the browser has made it smaller. Same as the bucket limit. */
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

/** Trimmed string, or null if empty; anything longer than `max` is rejected as invalid. */
function text(data: FormData, name: string, max: number): string | null | undefined {
  const value = data.get(name);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > max ? undefined : trimmed;
}

/** Whole number of m², null if empty, undefined if not a sensible number. */
function area(data: FormData): number | null | undefined {
  const value = text(data, "oppervlakte", 10);
  if (value == null) return value;
  if (!/^\d+$/.test(value)) return undefined;
  const n = Number(value);
  return n >= 1 && n <= 1_000_000 ? n : undefined;
}

/** yyyy-mm-dd from today (a day of slack for time zones), null if empty. */
function startDate(data: FormData): string | null | undefined {
  const value = text(data, "gewenste_datum", 10);
  if (value == null) return value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) return undefined;
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const inTwoYears = new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return value >= yesterday && value <= inTwoYears ? value : undefined;
}

type Photo = { bytes: Uint8Array; type: "image/jpeg" | "image/png" | "image/webp"; ext: string };

/** Recognises JPEG, PNG and WebP by their first bytes, not by what the browser claims. */
function sniffImage(b: Uint8Array): Omit<Photo, "bytes"> | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { type: "image/png", ext: "png" };
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { type: "image/webp", ext: "webp" };
  return null;
}

/** The photos in the form; undefined when there are too many, too big or not images. */
async function photos(data: FormData): Promise<Photo[] | undefined> {
  const files = data.getAll("fotos").filter((f): f is File => typeof f !== "string" && f.size > 0);
  if (files.length > maxQuotePhotos) return undefined;
  const result: Photo[] = [];
  for (const file of files) {
    if (file.size > MAX_PHOTO_BYTES) return undefined;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind) return undefined;
    result.push({ bytes, ...kind });
  }
  return result;
}

/**
 * Stores an offerte or terugbelverzoek in Supabase (table `aanvragen`, photos
 * in the private bucket `aanvraag-fotos`), e-mails Blinders about it and sends
 * the customer a confirmation via Brevo (src/lib/mail.ts).
 * Public endpoint: every field is validated again here, the browser checks are
 * only for the visitor's convenience.
 */
export async function submitAanvraag(
  soort: "offerte" | "terugbellen",
  data: FormData,
): Promise<SubmitResult> {
  // Honeypot: real visitors never see or fill this field, bots often do.
  if (text(data, "website", 200)) return { ok: true };
  if (soort !== "offerte" && soort !== "terugbellen") return { ok: false, error: "invalid" };

  const offerte = soort === "offerte";
  const taalValue = text(data, "taal", 2);
  const taal: Locale = taalValue && isLocale(taalValue) ? taalValue : "nl";

  const fields = {
    bedrijf: text(data, "bedrijf", 200),
    naam: text(data, "naam", 200),
    email: text(data, "email", 320),
    telefoon: text(data, "telefoon", 40),
    dienst: text(data, "dienst", 100),
    bericht: text(data, "bericht", 5000),
    // Only in the quote form.
    werkadres: offerte ? text(data, "werkadres", 300) : null,
    oppervlakte: offerte ? area(data) : null,
    gewenste_datum: offerte ? startDate(data) : null,
    frequentie: offerte ? text(data, "frequentie", 60) : null,
    opmerkingen: offerte ? text(data, "opmerkingen", 2000) : null,
  };
  const fotos = offerte ? await photos(data) : [];
  // undefined = too long or not valid
  if (Object.values(fields).some((v) => v === undefined) || !fotos) return { ok: false, error: "invalid" };
  const f = fields as { [K in keyof typeof fields]: Exclude<(typeof fields)[K], undefined> };

  // The forms send Dutch values (service title, frequency) in both languages.
  const [{ services, contact }, local] = await Promise.all([getSiteContent("nl"), getSiteContent(taal)]);
  const allowedServices = new Set([...services.map((s) => s.formValue), ...otherServiceOptions]);
  const frequencies: readonly string[] = frequencyOptions;
  const valid =
    f.bedrijf &&
    f.naam &&
    f.dienst &&
    allowedServices.has(f.dienst) &&
    (f.email === null || /^\S+@\S+\.\S+$/.test(f.email)) &&
    (f.telefoon === null || f.telefoon.replace(/\D/g, "").length >= 9) &&
    (f.frequentie === null || frequencies.includes(f.frequentie)) &&
    (offerte ? f.email && f.telefoon && f.werkadres && f.bericht : f.telefoon);
  if (!valid) return { ok: false, error: "invalid" };

  const supabase = supabaseServer();
  if (!supabase) {
    console.error("submitAanvraag: Supabase env vars are missing");
    return { ok: false, error: "failed" };
  }

  // Visitors can't read rows back, so the id is made here and used for the photo folder.
  const id = crypto.randomUUID();
  const paths: string[] = [];
  for (const [i, photo] of fotos.entries()) {
    const path = `${id}/${i + 1}.${photo.ext}`;
    const { error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(path, photo.bytes, { contentType: photo.type, upsert: false });
    if (error) {
      console.error("submitAanvraag: photo upload failed", error.message);
      return { ok: false, error: "failed" };
    }
    paths.push(path);
  }

  const row = { id, soort, taal, ...f, fotos: paths };
  const { error } = await supabase.from("aanvragen").insert(row);
  if (error) {
    console.error("submitAanvraag: insert failed", error.code, error.message);
    return { ok: false, error: "failed" };
  }

  // Stored first, so a failed e-mail never loses the request.
  const mail: AanvraagMail = { ...row, fotos: paths.length };
  const serviceLabel = local.services.find((s) => s.formValue === f.dienst)?.title ?? null;
  await Promise.all([
    sendAanvraagMail(mail, contact.email),
    sendBevestigingMail(mail, local.contact, { lang: taal, serviceLabel }),
  ]);
  return { ok: true };
}
