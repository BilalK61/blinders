"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
export type Sector = { title: string; photo: { src: string; alt: string } };

type Props = { sectors: Sector[]; texts: { label: string; previous: string; next: string } };

/** Horizontal row of sector photo cards with arrow buttons and a progress line. */
export function SectorSlider({ sectors, texts }: Props) {
  const scroller = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ start: 0, end: 1 });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth || 1;
      setState({ start: el.scrollLeft / max, end: (el.scrollLeft + el.clientWidth) / max });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
  };

  const atStart = state.start <= 0.001;
  const atEnd = state.end >= 0.999;
  const button =
    "grid size-11 place-items-center rounded-full border border-white/30 text-white transition-colors hover:border-gold hover:bg-gold hover:text-navy-deep disabled:pointer-events-none disabled:opacity-35";

  return (
    <div>
      <ul
        ref={scroller}
        tabIndex={0}
        aria-label={texts.label}
        className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {sectors.map((s, i) => (
          <li
            key={s.title}
            data-reveal
            style={{ "--i": i } as React.CSSProperties}
            className="group relative aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-leaf bg-navy sm:w-72"
          >
            <Image
              src={s.photo.src}
              alt={s.photo.alt}
              fill
              sizes="(min-width: 640px) 288px, 78vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-navy-deep from-5% via-navy-deep/75 via-30% to-transparent to-65%"
            />
            <h3 className="absolute inset-x-0 bottom-0 truncate p-5 font-display text-lg font-bold text-white">
              {s.title}
            </h3>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center gap-6">
        <div className="relative h-0.5 flex-1 overflow-hidden bg-white/15" aria-hidden="true">
          <span
            className="absolute inset-y-0 bg-gold transition-[left,width] duration-200"
            style={{ left: `${state.start * 100}%`, width: `${(state.end - state.start) * 100}%` }}
          />
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => move(-1)} disabled={atStart} aria-label={texts.previous} className={button}>
            <Icon name="arrow" className="size-5 rotate-180" />
          </button>
          <button type="button" onClick={() => move(1)} disabled={atEnd} aria-label={texts.next} className={button}>
            <Icon name="arrow" className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
