"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { submitAanvraag } from "@/app/actions";
import type { Contact } from "@/lib/site";
import { Honeypot, SendMessage, type FormTexts, type SendStatus, type ServiceOption } from "./FormParts";

const inputClass =
  "mt-1.5 block h-12 w-full rounded-sm border border-line bg-paper px-3.5 text-ink transition-colors focus:border-navy aria-[invalid=true]:border-error";

/** Short "call me back" form for the hero. */
export function CallbackForm({
  contact,
  serviceOptions,
  privacyHref,
  t,
}: {
  contact: Contact;
  serviceOptions: ServiceOption[];
  privacyHref: string;
  t: FormTexts;
}) {
  const [errors, setErrors] = useState<{ bedrijf?: string; naam?: string; telefoon?: string }>({});
  const [status, setStatus] = useState<SendStatus>("idle");
  const [sending, startSending] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const bedrijf = String(data.get("bedrijf") ?? "").trim();
    const naam = String(data.get("naam") ?? "").trim();
    const telefoon = String(data.get("telefoon") ?? "").trim();

    const next: typeof errors = {};
    if (!bedrijf) next.bedrijf = t.errors.company;
    if (!naam) next.naam = t.errors.name;
    if (telefoon.replace(/\D/g, "").length < 9) next.telefoon = t.errors.phone;
    setErrors(next);
    const firstError = next.bedrijf ? "cb-bedrijf" : next.naam ? "cb-naam" : next.telefoon ? "cb-telefoon" : null;
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }

    setStatus("sending");
    startSending(async () => {
      const result = await submitAanvraag("terugbellen", data);
      if (result.ok) {
        form.reset();
        setStatus("sent");
      } else {
        setStatus(result.error);
      }
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="relative space-y-4">
      <Honeypot label={t.honeypot} />
      <div>
        <label htmlFor="cb-bedrijf" className="text-sm font-semibold text-ink">
          {t.company}
        </label>
        <input
          id="cb-bedrijf"
          name="bedrijf"
          autoComplete="organization"
          className={inputClass}
          aria-invalid={!!errors.bedrijf}
          aria-describedby={errors.bedrijf ? "cb-bedrijf-error" : undefined}
        />
        {errors.bedrijf && (
          <p id="cb-bedrijf-error" className="enter-fade mt-1.5 text-sm text-error">
            {errors.bedrijf}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="cb-naam" className="text-sm font-semibold text-ink">
          {t.name}
        </label>
        <input
          id="cb-naam"
          name="naam"
          autoComplete="name"
          className={inputClass}
          aria-invalid={!!errors.naam}
          aria-describedby={errors.naam ? "cb-naam-error" : undefined}
        />
        {errors.naam && (
          <p id="cb-naam-error" className="enter-fade mt-1.5 text-sm text-error">
            {errors.naam}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="cb-telefoon" className="text-sm font-semibold text-ink">
          {t.phoneNumber}
        </label>
        <input
          id="cb-telefoon"
          name="telefoon"
          type="tel"
          autoComplete="tel"
          className={inputClass}
          aria-invalid={!!errors.telefoon}
          aria-describedby={errors.telefoon ? "cb-telefoon-error" : undefined}
        />
        {errors.telefoon && (
          <p id="cb-telefoon-error" className="enter-fade mt-1.5 text-sm text-error">
            {errors.telefoon}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="cb-dienst" className="text-sm font-semibold text-ink">
          {t.serviceShort}
        </label>
        <select id="cb-dienst" name="dienst" className={inputClass}>
          {serviceOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
          <option value="Iets anders">{t.somethingElse}</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-md bg-primary px-6 py-3.5 font-semibold text-white transition hover:bg-primary-hover active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
      >
        {sending ? t.sending : t.submitCallback}
      </button>
      <p className="text-xs text-muted">
        {t.privacyCallback}{" "}
        <Link href={privacyHref} className="underline underline-offset-2 hover:text-navy">
          {t.privacyLink}
        </Link>
        .
      </p>
      <SendMessage contact={contact} status={status} sentText={t.sentCallback} t={t} />
    </form>
  );
}
