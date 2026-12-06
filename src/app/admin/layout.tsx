import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Beheer — Blinders", template: "%s — Beheer Blinders" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-screen flex-col bg-mist text-ink">{children}</div>;
}
