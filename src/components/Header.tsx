import Link from "next/link";
import { getDictionary } from "@/lib/dictionaries";
import { homePath, type Locale } from "@/lib/i18n";
import { navItems, sectionHref } from "@/lib/nav";
import { company, servicePath, type Service } from "@/lib/site";
import { HomeLink, MenuLink } from "./HomeLink";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { navLink } from "./navStyles";
import { ServicesMenu, type MenuService } from "./ServicesMenu";

export function Header({ lang, services }: { lang: Locale; services: Service[] }) {
  const t = getDictionary(lang);
  const home = homePath(lang);
  const items = navItems(lang, t);
  // Only what the client menus need.
  const menuServices: MenuService[] = services.map((s) => ({
    id: s.id,
    href: servicePath(lang, s),
    title: s.title,
    text: s.text,
    points: s.points,
    photo: s.photo.src,
  }));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        {t.common.skipToContent}
      </a>
      {/* Shadow and gold reading-progress line, driven by scrolling (globals.css). */}
      <span aria-hidden="true" className="header-shadow pointer-events-none absolute inset-0" />
      <span aria-hidden="true" className="scroll-progress swoosh pointer-events-none absolute inset-x-0 -bottom-px h-0.5" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:h-20 sm:px-8">
        <HomeLink home={home} className="shrink-0" aria-label={`${company.shortName} — ${t.nav.home}`}>
          <Logo preload className="h-10 sm:h-12" textClassName="text-[7px] sm:text-[8px]" />
        </HomeLink>

        <nav aria-label={t.nav.mainMenu} className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[15px] font-medium">
            {items.map((item) =>
              item.key === "services" ? (
                <ServicesMenu
                  key={item.key}
                  services={menuServices}
                  label={item.label}
                  href={item.href}
                  texts={{
                    open: t.nav.openServices,
                    close: t.nav.closeServices,
                    closeButton: t.common.close,
                    all: t.common.allServices,
                    readMore: t.common.readMore,
                  }}
                />
              ) : (
                <li key={item.key}>
                  <MenuLink href={item.href} home={home} className={navLink}>
                    {item.label}
                  </MenuLink>
                </li>
              ),
            )}
          </ul>
        </nav>

        <Link
          href={sectionHref(lang, "contact")}
          className="group hidden items-center gap-2 rounded-md bg-gold px-5 py-3 text-[15px] font-semibold text-navy-deep transition-colors hover:bg-gold-light active:scale-[0.98] lg:inline-flex"
        >
          {t.common.requestQuote}
          <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>

        <MobileMenu
          lang={lang}
          home={home}
          items={items}
          services={menuServices}
          slugs={services.map((s) => s.slugs)}
          texts={{
            menu: t.nav.mobileMenu,
            open: t.nav.openMenu,
            close: t.nav.closeMenu,
            all: t.common.allServices,
            quote: t.common.requestQuote,
            quoteHref: sectionHref(lang, "contact"),
            otherLanguage: t.nav.otherLanguage,
            otherLanguageLabel: t.nav.otherLanguageLabel,
          }}
        />
      </div>
    </header>
  );
}
