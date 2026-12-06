"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { stagger } from "@/lib/motion";
import Link from "next/link";
import { servicePath, type Service } from "@/lib/site";
import { Icon } from "./Icon";

/**
 * Numbered list of services. Choosing one shows its photo and details: in a
 * sticky panel next to the list on desktop, inline under the row on smaller
 * screens.
 */
export function ServiceList({ services }: { services: Service[] }) {
  const [active, setActive] = useState(services[0]?.id);

  // Links in the service strip point to #<id>: open that service.
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (services.some((s) => s.id === id)) setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [services]);

  const current = services.find((s) => s.id === active) ?? services[0];
  if (!current) return null;

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
      <ul className="border-t border-line">
        {services.map((s, i) => {
          const isActive = s.id === current.id;
          return (
            <li key={s.id} id={s.id} data-reveal style={stagger(i)} className="scroll-mt-28 border-b border-line">
              <button
                type="button"
                aria-expanded={isActive}
                aria-controls={`dienst-${s.id}`}
                onClick={() => setActive(s.id)}
                onMouseEnter={() => {
                  if (window.matchMedia("(min-width: 1024px)").matches) setActive(s.id);
                }}
                className={`group relative flex w-full items-center gap-5 py-6 text-left transition-colors ${
                  isActive ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <span
                  className={`w-7 shrink-0 text-sm font-semibold tabular-nums transition-colors ${
                    isActive ? "text-gold-text" : "text-muted"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`flex-1 font-display text-xl font-bold tracking-tight transition-transform duration-300 ease-out sm:text-2xl ${
                    isActive ? "translate-x-1" : "group-hover:translate-x-1"
                  }`}
                >
                  {s.title}
                </span>
                <Icon
                  name="arrow"
                  className={`size-5 shrink-0 transition duration-300 ${
                    isActive ? "rotate-90 text-gold-text lg:-rotate-45" : "opacity-0 group-hover:opacity-60"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-navy transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>

              {/* Inline detail below lg */}
              {isActive && (
                <div id={`dienst-${s.id}`} className="enter pb-8 lg:hidden">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-mist">
                    <Image
                      src={s.photo.src}
                      alt={s.photo.alt}
                      fill
                      sizes="(min-width: 640px) 640px, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <Detail service={s} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Sticky panel on desktop */}
      <aside aria-live="polite" data-reveal style={stagger(1)} className="hidden lg:block">
        <div className="sticky top-32">
          <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-mist shadow-card">
            {services.map((s) => (
              <Image
                key={s.id}
                src={s.photo.src}
                alt={s.id === current.id ? s.photo.alt : ""}
                fill
                sizes="560px"
                className={`object-cover transition-[opacity,scale] duration-700 ease-out ${
                  s.id === current.id ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
                }`}
              />
            ))}
          </div>
          {/* key: the text slides in again when another service is chosen */}
          <div key={current.id} className="enter">
            <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink">{current.title}</h3>
            <Detail service={current} />
          </div>
        </div>
      </aside>
    </div>
  );
}

function Detail({ service: s }: { service: Service }) {
  return (
    <>
      <p className="mt-4 max-w-xl leading-7 text-ink">{s.text}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          href={servicePath(s.id)}
          className="group inline-flex items-center gap-2 rounded-md border border-line px-4 py-2.5 text-[15px] font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
        >
          Meer over {s.title.toLowerCase()}
          <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
        <a href="#contact" className="text-[15px] font-semibold text-navy underline underline-offset-4 hover:text-gold-text">
          Vraag een offerte aan
        </a>
      </div>
    </>
  );
}
