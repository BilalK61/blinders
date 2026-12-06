"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Link to the homepage. On the homepage itself it scrolls back to the top
 * (smoothly, unless reduced motion) instead of reloading the page. Clicks with
 * a modifier key (new tab, new window) behave like a normal link.
 */
export function HomeLink({ onClick, ...props }: Omit<ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      {...props}
      href="/"
      onClick={(e) => {
        onClick?.(e);
        const plainClick = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
        if (e.defaultPrevented || !plainClick || window.location.pathname !== "/") return;
        e.preventDefault();
        history.replaceState(null, "", "/"); // drop a #section from the address
        window.scrollTo({ top: 0 }); // smooth via html { scroll-behavior }
      }}
    />
  );
}

/** A menu link: HomeLink for "/", a Link for other pages and /#sections. */
export function MenuLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return href === "/" ? <HomeLink {...props} /> : <Link href={href} {...props} />;
}
