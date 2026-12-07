"use server";

import { getSiteContent } from "@/lib/content";
import { sendAanvraagMail } from "@/lib/mail";
import { otherServiceOptions } from "@/lib/site";
import { supabaseServer } from "@/lib/supabase";

export type SubmitResult = { ok: true } | { ok: false; error: "invalid" | "failed" };

/** Trimmed string, or null if empty; anything longer than `max` is rejected as invalid. */
function text(data: FormData, name: string, max: number): string | null | undefined {
  const value = data.get(name);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > max ? undefined : trimmed;
}

/**
 * Stores an offerte or terugbelverzoek in Supabase (table `aanvragen`) and
 * e-mails Blinders about it via Brevo (src/lib/mail.ts).
 * Public endpoint: every field is validated again here, the browser checks are
 * only for the visitor's convenience.
 */
export async function submitAanvraag(
  soort: "offerte" | "terugbellen",
  data: FormData,
): Promise<SubmitResult> {
  // Honeypot: real visitors never see or fill this field, bots often do.
  if (text(data, "website", 200)) return { ok: true };

  const fields = {
    bedrijf: text(data, "bedrijf", 200),
    naam: text(data, "naam", 200),
    email: text(data, "email", 320),
    telefoon: text(data, "telefoon", 40),
    dienst: text(data, "dienst", 100),
    bericht: text(data, "bericht", 5000),
  };
  // undefined = longer than allowed
  if (Object.values(fields).some((v) => v === undefined)) return { ok: false, error: "invalid" };
  const row = { soort, ...(fields as Record<keyof typeof fields, string | null>) };

  const { services, contact } = await getSiteContent();
  const allowedServices = new Set([...services.map((s) => s.title), ...otherServiceOptions]);
  const valid =
    (soort === "offerte" || soort === "terugbellen") &&
    row.bedrijf &&
    row.naam &&
    row.dienst &&
    allowedServices.has(row.dienst) &&
    (row.email === null || /^\S+@\S+\.\S+$/.test(row.email)) &&
    (row.telefoon === null || row.telefoon.replace(/\D/g, "").length >= 9) &&
    (soort === "offerte" ? row.email && row.bericht : row.telefoon);
  if (!valid) return { ok: false, error: "invalid" };

  const supabase = supabaseServer();
  if (!supabase) {
    console.error("submitAanvraag: Supabase env vars are missing");
    return { ok: false, error: "failed" };
  }

  const { error } = await supabase.from("aanvragen").insert(row);
  if (error) {
    console.error("submitAanvraag: insert failed", error.code, error.message);
    return { ok: false, error: "failed" };
  }

  // Stored first, so a failed e-mail never loses the request.
  await sendAanvraagMail(row, contact.email);
  return { ok: true };
}
