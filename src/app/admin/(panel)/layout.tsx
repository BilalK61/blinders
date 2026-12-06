import { Suspense } from "react";
import { AdminNav, AdminNavList } from "@/components/admin/AdminNav";
import { Logo } from "@/components/Logo";
import { signOut } from "../actions";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8">
          <Logo className="h-8" textClassName="text-[6px]" />
          <Suspense fallback={<AdminNavList pathname={null} />}>
            <AdminNav />
          </Suspense>
          <div className="ml-auto flex items-center gap-5 text-sm">
            <a href="/" target="_blank" className="font-semibold text-navy hover:text-gold-text">
              Website bekijken
            </a>
            <form action={signOut}>
              <button type="submit" className="font-semibold text-muted hover:text-ink">
                Uitloggen
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8">
        <Suspense fallback={<p className="text-muted">Laden…</p>}>{children}</Suspense>
      </main>
    </>
  );
}
