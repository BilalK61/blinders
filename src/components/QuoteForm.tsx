"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { submitAanvraag } from "@/app/actions";
import type { Locale } from "@/lib/i18n";
import { frequencyOptions, maxQuotePhotos, type Contact } from "@/lib/site";
import { Honeypot, SendMessage, type FormTexts, type SendStatus, type ServiceOption } from "./FormParts";
import { PhotoPicker, type PickedPhoto } from "./PhotoPicker";

type FieldName = "bedrijf" | "naam" | "email" | "telefoon" | "werkadres" | "oppervlakte" | "gewenste_datum" | "bericht";
type Errors = Partial<Record<FieldName, string>>;

const inputClass =
  "mt-1.5 block h-12 w-full rounded-sm border border-line bg-paper px-3.5 text-ink transition-colors focus:border-navy placeholder:text-muted/70 aria-[invalid=true]:border-error";

/** Today as yyyy-mm-dd in the visitor's own time zone. */
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function QuoteForm({
  lang,
  contact,
  serviceOptions,
  defaultService,
  privacyHref,
  t,
}: {
  lang: Locale;
  contact: Contact;
  serviceOptions: ServiceOption[];
  /** Value of the preselected service, e.g. on a service page. */
  defaultService?: string;
  privacyHref: string;
  t: FormTexts;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<SendStatus>("idle");
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [sending, startSending] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preparing) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (name: FieldName) => String(data.get(name) ?? "").trim();

    const next: Errors = {};
    if (!value("bedrijf")) next.bedrijf = t.errors.company;
    if (!value("naam")) next.naam = t.errors.name;
    if (!/^\S+@\S+\.\S+$/.test(value("email"))) next.email = t.errors.email;
    if (value("telefoon").replace(/\D/g, "").length < 9) next.telefoon = t.errors.phone;
    if (!value("werkadres")) next.werkadres = t.errors.workAddress;
    const area = value("oppervlakte");
    if (area && (!/^\d+$/.test(area) || Number(area) < 1 || Number(area) > 1_000_000)) {
      next.oppervlakte = t.errors.area;
    }
    const date = value("gewenste_datum");
    if (date && date < today()) next.gewenste_datum = t.errors.date;
    if (!value("bericht")) next.bericht = t.errors.message;
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    photos.forEach((p, i) => data.append("fotos", p.blob, `foto-${i + 1}.jpg`));
    setStatus("sending");
    startSending(async () => {
      const result = await submitAanvraag("offerte", data);
      if (result.ok) {
        form.reset();
        photos.forEach((p) => URL.revokeObjectURL(p.url));
        setPhotos([]);
        setStatus("sent");
      } else {
        setStatus(result.error);
      }
    });
  }

  /** Props that tie an input to its error message. */
  const aria = (name: FieldName) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form noValidate onSubmit={onSubmit} className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot label={t.honeypot} />
      <input type="hidden" name="taal" value={lang} />

      <Field id="bedrijf" label={t.company} error={errors.bedrijf}>
        <input id="bedrijf" name="bedrijf" autoComplete="organization" required className={inputClass} {...aria("bedrijf")} />
      </Field>
      <Field id="naam" label={t.contactPerson} error={errors.naam}>
        <input id="naam" name="naam" autoComplete="name" required className={inputClass} {...aria("naam")} />
      </Field>
      <Field id="email" label={t.email} error={errors.email}>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} {...aria("email")} />
      </Field>
      <Field id="telefoon" label={t.phone} error={errors.telefoon}>
        <input id="telefoon" name="telefoon" type="tel" autoComplete="tel" required className={inputClass} {...aria("telefoon")} />
      </Field>

      <div className="sm:col-span-2">
        <Field id="werkadres" label={t.workAddress} error={errors.werkadres}>
          <input
            id="werkadres"
            name="werkadres"
            autoComplete="street-address"
            required
            placeholder={t.workAddressPlaceholder}
            className={inputClass}
            {...aria("werkadres")}
          />
        </Field>
      </div>

      <Field id="dienst" label={t.service}>
        <select id="dienst" name="dienst" defaultValue={defaultService} className={inputClass}>
          {serviceOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
          <option value="Anders">{t.other}</option>
        </select>
      </Field>
      <Field id="frequentie" label={t.frequency} optional={t.optional}>
        <select id="frequentie" name="frequentie" defaultValue="" className={inputClass}>
          <option value="">{t.chooseFrequency}</option>
          {frequencyOptions.map((value, i) => (
            <option key={value} value={value}>
              {t.frequencies[i] ?? value}
            </option>
          ))}
        </select>
      </Field>

      <Field id="oppervlakte" label={t.area} optional={t.optional} error={errors.oppervlakte}>
        <input
          id="oppervlakte"
          name="oppervlakte"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={7}
          className={inputClass}
          {...aria("oppervlakte")}
        />
      </Field>
      <Field id="gewenste_datum" label={t.date} optional={t.optional} error={errors.gewenste_datum}>
        <input
          id="gewenste_datum"
          name="gewenste_datum"
          type="date"
          // Set when used rather than while rendering, so the page can be prerendered.
          onFocus={(e) => (e.currentTarget.min = today())}
          onPointerDown={(e) => (e.currentTarget.min = today())}
          className={inputClass}
          {...aria("gewenste_datum")}
        />
      </Field>

      <div className="sm:col-span-2">
        <Field id="bericht" label={t.message} error={errors.bericht}>
          <textarea
            id="bericht"
            name="bericht"
            rows={4}
            required
            placeholder={t.messagePlaceholder}
            className={`${inputClass} h-auto py-3`}
            {...aria("bericht")}
          />
        </Field>
      </div>

      <div className="sm:col-span-2">
        <PhotoPicker
          photos={photos}
          onChange={setPhotos}
          onBusyChange={setPreparing}
          max={maxQuotePhotos}
          t={{
            label: t.photos,
            optional: t.optional,
            hint: t.photosHint,
            add: t.photosAdd,
            remove: t.photosRemove,
            preparing: t.photosPreparing,
            tooMany: t.photosTooMany,
            unreadable: t.photosUnreadable,
          }}
        />
      </div>

      <div className="sm:col-span-2">
        <Field id="opmerkingen" label={t.notes} optional={t.optional}>
          <textarea id="opmerkingen" name="opmerkingen" rows={2} maxLength={2000} className={`${inputClass} h-auto py-3`} />
        </Field>
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {t.privacyQuote}{" "}
          <Link href={privacyHref} className="underline underline-offset-2 hover:text-navy">
            {t.privacyLink}
          </Link>
          .
        </p>
        <button
          type="submit"
          disabled={sending || preparing}
          className="shrink-0 whitespace-nowrap rounded-md bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-hover active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
        >
          {sending ? t.sending : preparing ? t.photosPreparing : t.submit}
        </button>
      </div>
      <div className="sm:col-span-2">
        <SendMessage contact={contact} status={status} sentText={t.sent} t={t} />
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
  /** The word "optional", shown after the label when set. */
  optional?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-muted"> ({optional})</span>}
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
