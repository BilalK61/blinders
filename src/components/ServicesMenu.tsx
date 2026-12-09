"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLink } from "./ArrowLink";
import { Icon } from "./Icon";
import { navLink } from "./navStyles";

/**
 * "Diensten" in the main menu: the word links to the services section, the
 * arrow next to it (or hovering) opens a full-width panel under the header:
 * the services on the left, the chosen one's summary in a navy panel and its
 * photo on the right. Hover or focus chooses a service. Escape, "Sluiten", a
 * click outside or tabbing away closes it.
 */
/** A service as the menus need it (built in Header). */
export type MenuService = { id: string; href: string; title: string; text: string; points: string[]; photo: string };

type Props = {
  services: MenuService[];
  /** "Diensten" and its link to the services section. */
  label: string;
  href: string;
  texts: { open: string; close: string; closeButton: string; all: string; readMore: string };
};

export function ServicesMenu({ services, label, href, texts }: Props) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(services[0]?.id);
  const rootRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const hoverOpen = () => {
    window.clearTimeout(closeTimer.current);
    if (!open) hoverOpenedAt.current = Date.now();
    setOpen(true);
  };
  const hoverClose = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 250);
  };
  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const active = services.find((s) => s.id === activeId) ?? services[0];

  return (
    // Not `relative`: the panel is positioned against the (sticky) header, so it spans the full width.
    <li
      ref={rootRef}
      className="flex items-center gap-0.5"
      onMouseEnter={hoverOpen}
      onMouseLeave={hoverClose}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <Link
        href={href}
        onClick={() => close()}
        className={`${navLink} ${open ? "text-gold-text after:scale-x-100" : ""}`}
      >
        {label}
      </Link>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="diensten-menu"
        aria-label={open ? texts.close : texts.open}
        onClick={() => {
          // Hovering already opened it: the click that follows shouldn't close it.
          if (Date.now() - hoverOpenedAt.current < 600) setOpen(true);
          else setOpen((v) => !v);
        }}
        className="flex size-7 items-center justify-center rounded-sm text-ink transition-colors hover:text-gold-text aria-expanded:text-gold-text"
      >
        <Icon name="chevron" className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {/* Dims the page under the panel. Not clickable itself: a click falls
          through to the page, which counts as a click outside and closes. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-full h-dvh bg-navy-deep/45 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* invisible (not just transparent) while closed, so its links can't be tabbed to */}
      <div
        id="diensten-menu"
        className={`absolute inset-x-0 top-full z-50 border-t border-line bg-paper font-normal shadow-card transition-[opacity,translate,visibility] duration-300 ease-out ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <div className="grid min-h-[min(30rem,calc(100dvh-9rem))] grid-cols-[minmax(0,1.2fr)_minmax(0,20rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.15fr)_minmax(0,24rem)_minmax(0,1fr)]">
          {/* 1. the services; the left padding lines the list up with the page content */}
          <div className="flex flex-col justify-between py-8 pr-6 xl:pr-8 pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <ul>
              {services.map((s, i) => {
                const isActive = s.id === active?.id;
                return (
                  <li
                    key={s.id}
                    style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }}
                    className={`transition duration-300 ease-out ${open ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}
                  >
                    <Link
                      href={s.href}
                      onClick={() => close()}
                      onMouseEnter={() => setActiveId(s.id)}
                      onFocus={() => setActiveId(s.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`group flex items-baseline gap-4 border-l-2 hyphens-auto py-3 pl-4 text-[17px] font-semibold transition-[border-color,color,padding] duration-200 ${
                        isActive ? "border-gold pl-5 text-navy" : "border-transparent text-muted hover:text-navy"
                      }`}
                    >
                      <span className={`text-sm tabular-nums ${isActive ? "text-gold-text" : "text-muted"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {s.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <ArrowLink href={href} className="mt-6 pl-4 text-[15px]">
              {texts.all}
            </ArrowLink>
          </div>

          {/* 2. summary of the chosen service */}
          <div className="relative flex flex-col bg-navy-deep p-8 text-white xl:p-10">
            <button
              type="button"
              onClick={() => close(true)}
              className="absolute right-6 top-5 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-on-dark-muted transition-colors hover:text-white"
            >
              {texts.closeButton}
              <Icon name="close" className="size-4" />
            </button>
            {active && (
              // key: the text slides in again when another service is chosen
              <div key={active.id} className="enter mt-6 flex flex-1 flex-col">
                <p className="font-display text-3xl font-bold leading-tight tracking-tight">{active.title}</p>
                <p className="mt-4 leading-7 text-on-dark-muted">{active.text}</p>
                {active.points.length > 0 && (
                  <ul className="mt-5 space-y-2 text-[15px]">
                    {active.points.slice(0, 3).map((p) => (
                      <li key={p} className="flex gap-2.5">
                        <Icon name="check" className="mt-0.5 size-4 shrink-0 text-gold" />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <ArrowLink href={active.href} tone="dark" className="mt-auto pt-6">
                  {texts.readMore}
                </ArrowLink>
              </div>
            )}
          </div>

          {/* 3. photo of the chosen service, cross-fading */}
          <div className="relative overflow-hidden bg-mist">
            {services.map((s) => (
              <Image
                key={s.id}
                src={s.photo}
                alt=""
                fill
                sizes="45vw"
                className={`object-cover transition-[opacity,scale] duration-700 ease-out ${
                  s.id === active?.id ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </li>
  );
}
