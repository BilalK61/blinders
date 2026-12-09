"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  /** The homepage of the current language: "/" or "/en". */
  home: string;
};

/**
 * Link to the homepage. On the homepage itself it scrolls back to the top
 * (smoothly, unless reduced motion) instead of reloading the page. Clicks with
 * a modifier key (new tab, new window) behave like a normal link.
 */
export function HomeLink({ home, onClick, ...props }: Props) {
  return (
    <Link
      {...props}
      href={home}
      onClick={(e) => {
        onClick?.(e);
        const plainClick = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
        if (e.defaultPrevented || !plainClick || window.location.pathname !== home) return;
        e.preventDefault();
        history.replaceState(null, "", home); // drop a #section from the address
        window.scrollTo({ top: 0 }); // smooth via html { scroll-behavior }
      }}
    />
  );
}

/** A menu link: HomeLink for the homepage, a Link for other pages and #sections. */
export function MenuLink({
  href,
  home,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string; home: string }) {
  return href === home ? <HomeLink home={home} {...props} /> : <Link href={href} {...props} />;
}
