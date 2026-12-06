import Link from "next/link";
import { company, nav, type Service } from "@/lib/site";
import { HomeLink, MenuLink } from "./HomeLink";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { navLink } from "./navStyles";
import { ServicesMenu } from "./ServicesMenu";

export function Header({ services }: { services: Service[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Naar de inhoud
      </a>
      {/* Shadow and gold reading-progress line, driven by scrolling (globals.css). */}
      <span aria-hidden="true" className="header-shadow pointer-events-none absolute inset-0" />
      <span aria-hidden="true" className="scroll-progress swoosh pointer-events-none absolute inset-x-0 -bottom-px h-0.5" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:h-20 sm:px-8">
        <HomeLink className="shrink-0" aria-label={`${company.shortName} — home`}>
          <Logo preload className="h-10 sm:h-12" textClassName="text-[7px] sm:text-[8px]" />
        </HomeLink>

        <nav aria-label="Hoofdmenu" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[15px] font-medium">
            {nav.map((item) =>
              item.href === "/#diensten" ? (
                <ServicesMenu key={item.href} services={services} />
              ) : (
                <li key={item.href}>
                  <MenuLink href={item.href} className={navLink}>
                    {item.label}
                  </MenuLink>
                </li>
              ),
            )}
          </ul>
        </nav>

        <Link
          href="/#contact"
          className="group hidden items-center gap-2 rounded-md bg-gold px-5 py-3 text-[15px] font-semibold text-navy-deep transition-colors hover:bg-gold-light active:scale-[0.98] lg:inline-flex"
        >
          Offerte aanvragen
          <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>

        <MobileMenu services={services} />
      </div>
    </header>
  );
}
