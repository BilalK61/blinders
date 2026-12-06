"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nav, servicePath, type Service } from "@/lib/site";
import { MenuLink } from "./HomeLink";
import { Icon } from "./Icon";

export function MobileMenu({ services }: { services: Service[] }) {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex size-11 items-center justify-center rounded-md border border-line text-ink"
      >
        {/* key: the icon fades in again each time it switches */}
        <Icon key={open ? "close" : "menu"} name={open ? "close" : "menu"} className="enter-fade size-6" />
        <span className="sr-only">{open ? "Menu sluiten" : "Menu openen"}</span>
      </button>

      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full border-b border-line bg-paper shadow-card transition duration-300 ease-out ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <nav aria-label="Mobiel menu" className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
          <ul className="flex flex-col">
            {nav.map((item) =>
              item.href === "/#diensten" ? (
                <li key={item.href} className="border-b border-line">
                  <button
                    type="button"
                    aria-expanded={servicesOpen}
                    aria-controls="mobile-diensten"
                    onClick={() => setServicesOpen((v) => !v)}
                    className="flex w-full items-center justify-between py-3.5 text-lg font-medium text-ink"
                  >
                    {item.label}
                    <Icon name="chevron" className={`size-5 transition-transform duration-300 ${servicesOpen ? "rotate-180" : ""}`} />
                  </button>
                  {/* Opens by animating the grid row from 0 to its full height; inert while closed. */}
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      servicesOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                  <div className="overflow-hidden">
                  <ul id="mobile-diensten" inert={!servicesOpen} className="pb-3 pl-4">
                    {[...services.map((s) => ({ href: servicePath(s.id), label: s.title })), { href: "/#diensten", label: "Alle diensten" }].map(
                      (sub) => (
                        <li key={sub.href}>
                          <a
                            href={sub.href}
                            onClick={() => setOpen(false)}
                            className={`block py-2.5 text-[15px] ${sub.href === "/#diensten" ? "font-semibold text-navy" : "text-muted"}`}
                          >
                            {sub.label}
                          </a>
                        </li>
                      ),
                    )}
                  </ul>
                  </div>
                  </div>
                </li>
              ) : (
              <li key={item.href}>
                <MenuLink
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-line py-3.5 text-lg font-medium text-ink"
                >
                  {item.label}
                </MenuLink>
              </li>
              ),
            )}
          </ul>
          <Link
            href="/#contact"
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-md bg-gold px-5 py-3 text-center font-semibold text-navy-deep transition-colors hover:bg-gold-light active:scale-[0.98]"
          >
            Offerte aanvragen
          </Link>
        </nav>
      </div>
    </div>
  );
}
