"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { signOut } from "@/app/admin/actions";
import { Icon, type IconName } from "@/components/Icon";
import { company } from "@/lib/site";

const items: { href: string; label: string; short: string; icon: IconName }[] = [
  { href: "/admin", label: "Aanvragen", short: "Aanvragen", icon: "inbox" },
  { href: "/admin/diensten", label: "Diensten", short: "Diensten", icon: "list" },
  { href: "/admin/gegevens", label: "Contactgegevens", short: "Gegevens", icon: "building" },
];

const isActive = (href: string, pathname: string | null) =>
  href === "/admin" ? pathname === "/admin" : !!pathname?.startsWith(href);

/** Re-renders when an attribute on <html> changes (both menus share the state). */
function subscribeHtml(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-admin-theme", "data-admin-rail"] });
  return () => observer.disconnect();
}

/** Reads and writes an attribute on <html> that the head script set before paint. */
function useHtmlAttr(name: "adminTheme" | "adminRail", storageKey: string) {
  const value = useSyncExternalStore(
    subscribeHtml,
    () => document.documentElement.dataset[name],
    () => undefined,
  );
  const update = (next: string | undefined) => {
    const root = document.documentElement;
    if (next) root.dataset[name] = next;
    else delete root.dataset[name];
    try {
      if (next) localStorage.setItem(storageKey, next);
      else localStorage.removeItem(storageKey);
    } catch {}
  };
  return [value, update] as const;
}

/** Light/dark switch; the choice is remembered on this device. */
function useTheme() {
  const [theme, setTheme] = useHtmlAttr("adminTheme", "admin-theme");
  const dark = theme === "dark";
  return { dark, toggle: () => setTheme(dark ? "light" : "dark") };
}

/* Shared look of rail rows: icon stays put, the label fades in when the rail opens. */
const row =
  "group relative flex h-11 w-full items-center gap-3 rounded-a px-[0.8125rem] text-[15px] font-semibold transition-colors duration-150";
const labelCls =
  "whitespace-nowrap opacity-0 transition-opacity duration-200 rail-open:opacity-100";
/** Tooltip with the name while the rail is closed. */
const tip =
  "pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-a bg-a-contrast px-2.5 py-1.5 text-xs font-semibold text-a-on-contrast opacity-0 shadow-a transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 rail-open:hidden";

/**
 * Left icon rail (768px and up). Clicking the logo opens or closes it; the
 * choice is remembered. Needs <Suspense> (reads the URL); the fallback is
 * <AdminRailView pathname={null} />.
 */
export function AdminRail() {
  return <AdminRailView pathname={usePathname()} />;
}

export function AdminRailView({ pathname }: { pathname: string | null }) {
  const [rail, setRail] = useHtmlAttr("adminRail", "admin-rail");
  const open = rail === "open";
  const { dark, toggle } = useTheme();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-(--a-rail-w) flex-col border-r border-a-border bg-a-card px-3 py-4 transition-[width] duration-250 ease-a-std md:flex">
      <button
        type="button"
        onClick={() => setRail(open ? undefined : "open")}
        aria-expanded={open}
        aria-label={open ? "Menu inklappen" : "Menu uitklappen"}
        className="flex h-12 items-center overflow-hidden rounded-a px-1.5"
      >
        <Image src="/brand/mark.png" alt="" width={36} height={28} className="h-7 w-9 shrink-0 object-contain rail-open:hidden" />
        <span className="hidden rail-open:block">
          <Image src="/brand/wordmark.png" alt={company.name} width={1400} height={343} className="h-8 w-auto adark:hidden" />
          <Image
            src="/brand/wordmark-light.png"
            alt={company.name}
            width={1400}
            height={343}
            className="hidden h-8 w-auto adark:block"
          />
        </span>
      </button>

      <nav aria-label="Beheer" className="mt-6">
        <ul className="space-y-1">
          {items.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`${row} ${
                    active ? "bg-a-accent-soft text-a-accent" : "text-a-muted hover:bg-a-bg hover:text-a-ink"
                  }`}
                >
                  <Icon name={item.icon} className="size-5 shrink-0" />
                  <span className={labelCls}>{item.label}</span>
                  <span className={tip}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto space-y-1 border-t border-a-border pt-3">
        <a href="/" target="_blank" className={`${row} text-a-muted hover:bg-a-bg hover:text-a-ink`}>
          <Icon name="external" className="size-5 shrink-0" />
          <span className={labelCls}>Website bekijken</span>
          <span className={tip}>Website bekijken</span>
        </a>
        <button type="button" onClick={toggle} className={`${row} text-a-muted hover:bg-a-bg hover:text-a-ink`}>
          <Icon name={dark ? "sun" : "moon"} className="size-5 shrink-0" />
          <span className={labelCls}>{dark ? "Lichte weergave" : "Donkere weergave"}</span>
          <span className={tip}>{dark ? "Lichte weergave" : "Donkere weergave"}</span>
        </button>
        <form action={signOut}>
          <button type="submit" className={`${row} text-a-muted hover:bg-a-danger-soft hover:text-a-danger`}>
            <Icon name="logout" className="size-5 shrink-0" />
            <span className={labelCls}>Uitloggen</span>
            <span className={tip}>Uitloggen</span>
          </button>
        </form>
      </div>
    </aside>
  );
}

/** Bottom tab bar below 768px. Needs <Suspense>; fallback <AdminTabBarView pathname={null} />. */
export function AdminTabBar() {
  return <AdminTabBarView pathname={usePathname()} />;
}

export function AdminTabBarView({ pathname }: { pathname: string | null }) {
  const { dark, toggle } = useTheme();
  const tab =
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-a py-1.5 text-[11px] font-semibold transition-colors";
  return (
    <nav
      aria-label="Beheer"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch gap-1 border-t border-white/10 bg-a-contrast px-2 py-1.5 md:hidden"
    >
      {items.map((item) => {
        const active = isActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`${tab} ${active ? "bg-a-on-contrast/12 text-a-on-contrast" : "text-a-on-contrast-muted"}`}
          >
            <Icon name={item.icon} className="size-5" />
            {item.short}
          </Link>
        );
      })}
      <button type="button" onClick={toggle} className={`${tab} text-a-on-contrast-muted`}>
        <Icon name={dark ? "sun" : "moon"} className="size-5" />
        {dark ? "Licht" : "Donker"}
      </button>
      <form action={signOut} className="flex min-w-0 flex-1">
        <button type="submit" className={`${tab} text-a-on-contrast-muted`}>
          <Icon name="logout" className="size-5" />
          Uitloggen
        </button>
      </form>
    </nav>
  );
}
