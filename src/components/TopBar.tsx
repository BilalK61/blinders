import { getDictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { telHref, type Contact, type Service } from "@/lib/site";
import { Icon } from "./Icon";
import { LanguageSwitch } from "./LanguageSwitch";
import { Placeholder } from "./Placeholder";

type Props = { lang: Locale; contact: Contact; services: Service[] };

/** Thin navy utility bar above the header: phone, e-mail, service area and the language switch. */
export function TopBar({ lang, contact, services }: Props) {
  const t = getDictionary(lang);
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
              <Placeholder onDark>{t.placeholder.phone}</Placeholder>
            )}
          </li>
          <li className="flex items-center gap-2">
            <Icon name="mail" className="size-3.5 text-gold" />
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="hover:text-white">
                {contact.email}
              </a>
            ) : (
              <Placeholder onDark>{t.placeholder.email}</Placeholder>
            )}
          </li>
        </ul>
        <div className="flex items-center gap-6">
          <p className="flex items-center gap-2">
            <Icon name="pin" className="size-3.5 text-gold" />
            {contact.region ?? <Placeholder onDark>{t.placeholder.region}</Placeholder>}
          </p>
          <LanguageSwitch
            lang={lang}
            slugs={services.map((s) => s.slugs)}
            label={t.nav.otherLanguage}
            title={t.nav.otherLanguageLabel}
            className="font-semibold text-white underline-offset-4 hover:text-gold-light hover:underline"
          />
        </div>
      </div>
    </div>
  );
}
