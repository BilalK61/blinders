import { Suspense } from "react";
import { AdminRail, AdminRailView, AdminTabBar, AdminTabBarView } from "@/components/admin/AdminNav";

/** App shell: icon rail on the left (md+), tab bar at the bottom on phones. */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Suspense fallback={<AdminRailView pathname={null} />}>
        <AdminRail />
      </Suspense>
      <main className="flex-1 px-4 pt-5 pb-24 transition-[padding] duration-250 ease-a-std sm:px-6 md:pb-10 md:pl-[calc(var(--a-rail-w)+1.5rem)]">
        <Suspense fallback={<p className="text-a-muted">Laden…</p>}>{children}</Suspense>
      </main>
      <Suspense fallback={<AdminTabBarView pathname={null} />}>
        <AdminTabBar />
      </Suspense>
    </>
  );
}
