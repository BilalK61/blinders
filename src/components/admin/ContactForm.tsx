"use client";

import { saveContact } from "@/app/admin/actions";
import type { Contact } from "@/lib/site";
import { useFormAction } from "./useFormAction";
import { button, card, input, label } from "./ui";

const fields: { name: string; key: keyof Contact; label: string; hint?: string; type?: string; max: number }[] = [
  { name: "telefoon", key: "phone", label: "Telefoon", type: "tel", max: 40 },
  { name: "email", key: "email", label: "E-mail", type: "email", max: 320 },
  { name: "bereikbaar", key: "hours", label: "Bereikbaar", hint: "Bijvoorbeeld: Ma–Vr 08.00–17.00 uur", max: 200 },
  { name: "werkgebied", key: "region", label: "Werkgebied", hint: "Bijvoorbeeld: Eindhoven en omgeving", max: 200 },
  { name: "adres", key: "address", label: "Adres", hint: "Bijvoorbeeld: Straat 1, 1234 AB Eindhoven", max: 300 },
  { name: "kvk", key: "kvk", label: "KvK-nummer", max: 20 },
];

export function ContactForm({ contact }: { contact: Contact }) {
  const { state, pending, onSubmit } = useFormAction(saveContact);
  return (
    <form onSubmit={onSubmit} className={`${card} mt-8 grid gap-5 p-6 sm:grid-cols-2 sm:p-8`}>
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
        <p role="status" className="text-sm">
          {state?.ok && <span className="font-semibold text-navy">Opgeslagen. De website is bijgewerkt.</span>}
          {state?.error && <span className="text-error">{state.error}</span>}
        </p>
      </div>
    </form>
  );
}
