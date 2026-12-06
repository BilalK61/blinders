"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Aanvragen" },
  { href: "/admin/diensten", label: "Diensten" },
  { href: "/admin/gegevens", label: "Contactgegevens" },
];

/** Menu with the current page marked. Needs a <Suspense> around it. */
export function AdminNav() {
  return <AdminNavList pathname={usePathname()} />;
}

/** Menu without reading the URL, also used as the Suspense fallback. */
export function AdminNavList({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Beheer">
      <ul className="flex gap-6 text-[15px] font-semibold">
        {items.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : !!pathname?.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`border-b-2 pb-1 ${active ? "border-gold text-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
