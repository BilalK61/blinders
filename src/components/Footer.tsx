import Link from "next/link";
import { company, nav, servicePath, telHref, type Contact, type Service } from "@/lib/site";
import { stagger } from "@/lib/motion";
import { MenuLink } from "./HomeLink";
import { Logo } from "./Logo";
import { Placeholder } from "./Placeholder";

export function Footer({ contact, services }: { contact: Contact; services: Service[] }) {
  return (
    <footer className="bg-navy-deep pb-20 text-on-dark-muted md:pb-0">
      <div className="swoosh h-1" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div data-reveal style={stagger(0)}>
          <Logo variant="light" className="h-14" textClassName="text-[9.5px]" />
          <p className="mt-5 max-w-xs text-sm leading-6">
            Professionele schoonmaak voor bedrijven
            {contact.region ? ` in ${contact.region}` : ""}.
          </p>
        </div>

        <div data-reveal style={stagger(1)}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">Diensten</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={servicePath(s.id)} className="inline-block transition-[color,translate] duration-200 hover:translate-x-1 hover:text-white">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal style={stagger(2)}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">Menu</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <MenuLink href={n.href} className="inline-block transition-[color,translate] duration-200 hover:translate-x-1 hover:text-white">
                  {n.label}
                </MenuLink>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal style={stagger(3)}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              {contact.phone ? (
                <a href={telHref(contact.phone)} className="inline-block transition-[color,translate] duration-200 hover:translate-x-1 hover:text-white">
                  {contact.phone}
                </a>
              ) : (
                <Placeholder onDark>telefoon</Placeholder>
              )}
            </li>
            <li>
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className="inline-block transition-[color,translate] duration-200 hover:translate-x-1 hover:text-white">
                  {contact.email}
                </a>
              ) : (
                <Placeholder onDark>e-mail</Placeholder>
              )}
            </li>
            <li>{contact.address ?? <Placeholder onDark>adres</Placeholder>}</li>
            <li>{contact.hours ?? <Placeholder onDark>openingstijden</Placeholder>}</li>
            <li>KvK: {contact.kvk ?? <Placeholder onDark>KvK-nummer</Placeholder>}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-5 py-5 text-xs sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p>© {company.name}</p>
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacyverklaring
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
