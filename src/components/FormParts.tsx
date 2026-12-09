import type { Dictionary } from "@/lib/dictionaries";
import { telHref, type Contact } from "@/lib/site";

/** Texts of the forms (dictionary section "form"). */
export type FormTexts = Dictionary["form"];

/** A choice in the service field: the stored (Dutch) value and the shown label. */
export type ServiceOption = { value: string; label: string };

export type SendStatus = "idle" | "sending" | "sent" | "invalid" | "failed";

/** Invisible field that people never fill in but spam bots often do. */
export function Honeypot({ label = "Website" }: { label?: string }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        {label}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

/** Result of sending a form, announced to screen readers. */
export function SendMessage({
  status,
  sentText,
  contact,
  t,
}: {
  status: SendStatus;
  sentText: string;
  contact: Pick<Contact, "phone" | "email">;
  t: FormTexts;
}) {
  return (
    <p role="status" className="text-sm">
      {status === "sent" && <span className="enter inline-block font-semibold text-navy">{sentText}</span>}
      {status === "invalid" && <span className="enter inline-block text-error">{t.invalid}</span>}
      {status === "failed" && (
        <span className="enter inline-block text-error">
          {t.failed}
          {contact.phone || contact.email ? t.failedContact : "."}
          {contact.phone && (
            <a href={telHref(contact.phone)} className="font-semibold underline">
              {contact.phone}
            </a>
          )}
          {contact.phone && contact.email && " · "}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="font-semibold underline">
              {contact.email}
            </a>
          )}
        </span>
      )}
    </p>
  );
}
