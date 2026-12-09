import Link from "next/link";
import { getDictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { sectionHref } from "@/lib/nav";
import { telHref, type Contact } from "@/lib/site";
import { Icon } from "./Icon";

/** Fixed bar on phones and tablets with the two main actions (the sticky header has them from lg). */
export function MobileCtaBar({ lang, contact }: { lang: Locale; contact: Contact }) {
  const t = getDictionary(lang);
  return (
    <div className="enter-up fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy-deep/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="flex gap-3">
        {contact.phone && (
          <a
            href={telHref(contact.phone)}
            className="flex flex-1 items-center justify-center gap-2 rounded-md border border-white/25 py-3 font-semibold text-white transition active:scale-[0.97]"
          >
            <Icon name="phone" className="size-4" />
            {t.common.call}
          </a>
        )}
        <Link
          href={sectionHref(lang, "contact")}
          className="flex flex-1 items-center justify-center gap-2 rounded-md bg-gold py-3 font-semibold text-navy-deep transition hover:bg-gold-light active:scale-[0.97]"
        >
          {t.common.requestQuote}
          <Icon name="arrow" className="size-4" />
        </Link>
      </div>
    </div>
  );
}
