"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { servicePath, type Service } from "@/lib/site";
import { Icon } from "./Icon";
import { navLink } from "./navStyles";

/**
 * "Diensten" in the main menu: the word links to the services section, the
 * arrow next to it (or hovering) opens a dropdown of the services. Escape, a
 * click outside or tabbing away closes it.
 */
export function ServicesMenu({ services }: { services: Service[] }) {
  const [open, setOpen] = useState(false);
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
    closeTimer.current = window.setTimeout(() => setOpen(false), 150);
  };

  return (
    <li
      ref={rootRef}
      className="relative flex items-center gap-0.5"
      onMouseEnter={hoverOpen}
      onMouseLeave={hoverClose}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <Link
        href="/#diensten"
        onClick={() => setOpen(false)}
        className={`${navLink} ${open ? "text-gold-text after:scale-x-100" : ""}`}
      >
        Diensten
      </Link>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="diensten-menu"
        aria-label={open ? "Dienstenmenu sluiten" : "Dienstenmenu openen"}
        onClick={() => {
          // Hovering already opened it: the click that follows shouldn't close it.
          if (Date.now() - hoverOpenedAt.current < 600) setOpen(true);
          else setOpen((v) => !v);
        }}
        className="flex size-7 items-center justify-center rounded-sm text-ink transition-colors hover:text-gold-text aria-expanded:text-gold-text"
      >
        <Icon name="chevron" className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {/* invisible (not just transparent) while closed, so its links can't be tabbed to */}
      <div
        id="diensten-menu"
        className={`absolute left-1/2 top-full z-50 -translate-x-1/2 pt-4 transition duration-200 ease-out ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <ul className="w-80 rounded-lg border border-line bg-paper p-2 shadow-card">
          {services.map((s, i) => (
            <li
              key={s.id}
              style={{ transitionDelay: open ? `${60 + i * 30}ms` : "0ms" }}
              className={`transition duration-300 ease-out ${open ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"}`}
            >
              <Link
                href={servicePath(s.id)}
                onClick={() => setOpen(false)}
                className="block rounded-md px-4 py-2.5 text-[15px] text-ink transition-[background-color,color,padding] duration-200 hover:bg-mist hover:pl-5 hover:text-navy"
              >
                {s.title}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-line pt-1">
            <Link
              href="/#diensten"
              onClick={() => setOpen(false)}
              className="group flex items-center justify-between rounded-md px-4 py-2.5 text-[15px] font-semibold text-navy transition-colors hover:bg-mist"
            >
              Alle diensten
              <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </li>
        </ul>
      </div>
    </li>
  );
}
