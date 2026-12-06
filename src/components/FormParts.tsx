import { telHref, type Contact } from "@/lib/site";

export type SendStatus = "idle" | "sending" | "sent" | "invalid" | "failed";

/** Invisible field that people never fill in but spam bots often do. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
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
}: {
  status: SendStatus;
  sentText: string;
  contact: Pick<Contact, "phone" | "email">;
}) {
  return (
    <p role="status" className="text-sm">
      {status === "sent" && <span className="enter inline-block font-semibold text-navy">{sentText}</span>}
      {status === "invalid" && <span className="enter inline-block text-error">Controleer de velden en probeer het opnieuw.</span>}
      {status === "failed" && (
        <span className="enter inline-block text-error">
          Versturen is niet gelukt. Probeer het opnieuw
          {contact.phone || contact.email ? " of neem direct contact op: " : "."}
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
