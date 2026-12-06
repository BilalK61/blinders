"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { submitAanvraag } from "@/app/actions";
import type { Contact } from "@/lib/site";
import { Honeypot, SendMessage, type SendStatus } from "./FormParts";

type Errors = Partial<Record<"bedrijf" | "naam" | "email" | "telefoon" | "bericht", string>>;

const inputClass =
  "mt-1.5 block h-12 w-full rounded-sm border border-line bg-paper px-3.5 text-ink transition-colors focus:border-navy placeholder:text-muted/70 aria-[invalid=true]:border-error";

export function QuoteForm({
  contact,
  serviceOptions,
  defaultService,
}: {
  contact: Contact;
  serviceOptions: string[];
  /** Preselected service, e.g. on a service page. */
  defaultService?: string;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<SendStatus>("idle");
  const [sending, startSending] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const bedrijf = String(data.get("bedrijf") ?? "").trim();
    const naam = String(data.get("naam") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const telefoon = String(data.get("telefoon") ?? "").trim();
    const bericht = String(data.get("bericht") ?? "").trim();

    const next: Errors = {};
    if (!bedrijf) next.bedrijf = "Vul de naam van uw bedrijf of organisatie in.";
    if (!naam) next.naam = "Vul uw naam in.";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Vul een geldig e-mailadres in.";
    if (telefoon && telefoon.replace(/\D/g, "").length < 9) next.telefoon = "Vul een geldig telefoonnummer in.";
    if (!bericht) next.bericht = "Vertel kort wat er schoongemaakt moet worden.";
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    startSending(async () => {
      const result = await submitAanvraag("offerte", data);
      if (result.ok) {
        form.reset();
        setStatus("sent");
      } else {
        setStatus(result.error);
      }
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot />
      <Field id="bedrijf" label="Bedrijfsnaam" error={errors.bedrijf}>
        <input id="bedrijf" name="bedrijf" autoComplete="organization" className={inputClass} aria-invalid={!!errors.bedrijf} aria-describedby={errors.bedrijf ? "bedrijf-error" : undefined} />
      </Field>
      <Field id="naam" label="Contactpersoon" error={errors.naam}>
        <input id="naam" name="naam" autoComplete="name" className={inputClass} aria-invalid={!!errors.naam} aria-describedby={errors.naam ? "naam-error" : undefined} />
      </Field>
      <Field id="email" label="E-mail" error={errors.email}>
        <input id="email" name="email" type="email" autoComplete="email" className={inputClass} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
      </Field>
      <Field id="telefoon" label="Telefoon" optional error={errors.telefoon}>
        <input id="telefoon" name="telefoon" type="tel" autoComplete="tel" className={inputClass} aria-invalid={!!errors.telefoon} aria-describedby={errors.telefoon ? "telefoon-error" : undefined} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="dienst" label="Dienst">
          <select id="dienst" name="dienst" defaultValue={defaultService} className={inputClass}>
            {serviceOptions.map((title) => (
              <option key={title}>{title}</option>
            ))}
            <option>Anders</option>
          </select>
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field id="bericht" label="Wat moet er schoongemaakt worden?" error={errors.bericht}>
          <textarea
            id="bericht"
            name="bericht"
            rows={5}
            placeholder="Bijvoorbeeld: kantoor van 300 m², twee keer per week"
            className={`${inputClass} h-auto py-3`}
            aria-invalid={!!errors.bericht}
            aria-describedby={errors.bericht ? "bericht-error" : undefined}
          />
        </Field>
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          We gebruiken uw gegevens alleen om op uw aanvraag te reageren. Zie onze{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-navy">
            privacyverklaring
          </Link>
          .
        </p>
        <button
          type="submit"
          disabled={sending}
          className="shrink-0 whitespace-nowrap rounded-md bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-hover active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
        >
          {sending ? "Bezig met versturen…" : "Verstuur aanvraag"}
        </button>
      </div>
      <div className="sm:col-span-2">
        <SendMessage
          contact={contact}
          status={status}
          sentText="Bedankt, uw aanvraag is verstuurd. We nemen zo snel mogelijk contact met u op."
        />
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-muted"> (optioneel)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="enter-fade mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
