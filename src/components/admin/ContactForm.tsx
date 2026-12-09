"use client";

import { saveContact } from "@/app/admin/actions";
import type { Contact } from "@/lib/site";
import { useFormAction } from "./useFormAction";
import { alertError, alertSuccess, button, card, cardTitle, input, label } from "./ui";

const fields: { name: string; key: keyof Contact; label: string; hint?: string; type?: string; max: number }[] = [
  { name: "telefoon", key: "phone", label: "Telefoon", type: "tel", max: 40 },
  { name: "email", key: "email", label: "E-mail", type: "email", max: 320 },
  {
    name: "whatsapp",
    key: "whatsapp",
    label: "WhatsApp",
    hint: "Leeg laten = geen WhatsApp-knop",
    type: "tel",
    max: 40,
  },
  { name: "bereikbaar", key: "hours", label: "Bereikbaar", hint: "Bijvoorbeeld: Ma–Vr 08.00–17.00 uur", max: 200 },
  { name: "werkgebied", key: "region", label: "Werkgebied", hint: "Bijvoorbeeld: Eindhoven en omgeving", max: 200 },
  { name: "adres", key: "address", label: "Adres", hint: "Bijvoorbeeld: Straat 1, 1234 AB Eindhoven", max: 300 },
  { name: "kvk", key: "kvk", label: "KvK-nummer", max: 20 },
];

export function ContactForm({ contact }: { contact: Contact }) {
  const { state, pending, onSubmit } = useFormAction(saveContact);
  return (
    <form
      onSubmit={onSubmit}
      style={{ "--i": 1 } as React.CSSProperties}
      className={`a-rise ${card} grid max-w-4xl gap-5 p-5 sm:grid-cols-2 sm:p-6`}
    >
      <h2 className={`${cardTitle} sm:col-span-2`}>Bedrijfsgegevens</h2>
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className={label}>
            {f.label}
          </label>
          <input
            id={f.name}
            name={f.name}
            type={f.type ?? "text"}
            maxLength={f.max}
            defaultValue={contact[f.key] ?? ""}
            placeholder={f.hint}
            className={input}
          />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} className={button}>
          {pending ? "Bezig met opslaan…" : "Opslaan"}
        </button>
        <div role="status">
          {state?.ok && <p className={alertSuccess}>Opgeslagen. De website is bijgewerkt.</p>}
          {state?.error && <p className={alertError}>{state.error}</p>}
        </div>
      </div>
    </form>
  );
}
