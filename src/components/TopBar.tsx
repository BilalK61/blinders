import { telHref, type Contact } from "@/lib/site";
import { Icon } from "./Icon";
import { Placeholder } from "./Placeholder";

/** Thin navy utility bar above the header: phone, e-mail, opening hours. */
export function TopBar({ contact }: { contact: Contact }) {
  return (
    <div className="enter-fade hidden bg-navy-deep text-[13px] text-on-dark-muted md:block">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <ul className="flex items-center gap-6">
          <li className="flex items-center gap-2">
            <Icon name="phone" className="size-3.5 text-gold" />
            {contact.phone ? (
              <a href={telHref(contact.phone)} className="hover:text-white">
                {contact.phone}
              </a>
            ) : (
              <Placeholder onDark>telefoon</Placeholder>
            )}
          </li>
          <li className="flex items-center gap-2">
            <Icon name="mail" className="size-3.5 text-gold" />
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="hover:text-white">
                {contact.email}
              </a>
            ) : (
              <Placeholder onDark>e-mail</Placeholder>
            )}
          </li>
          <li className="hidden items-center gap-2 lg:flex">
            <Icon name="calendar" className="size-3.5 text-gold" />
            {contact.hours ?? <Placeholder onDark>openingstijden</Placeholder>}
          </li>
        </ul>
        <p className="flex items-center gap-2">
          <Icon name="pin" className="size-3.5 text-gold" />
          {contact.region ?? <Placeholder onDark>werkgebied</Placeholder>}
        </p>
      </div>
    </div>
  );
}
