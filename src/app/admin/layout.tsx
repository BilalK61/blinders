import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Beheer — Blinders", template: "%s — Beheer Blinders" },
  robots: { index: false, follow: false },
};

/**
 * Sets the admin theme (stored choice, else the device setting) and the rail
 * state on <html> before the page paints, so there is no flash. Styles:
 * src/app/admin-tokens.css.
 */
const themeScript = `try{var d=document.documentElement,t=localStorage.getItem("admin-theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.adminTheme=t;if(localStorage.getItem("admin-rail")==="open")d.dataset.adminRail="open"}catch(e){}`;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-ui flex min-h-dvh flex-col bg-a-bg font-sans text-a-ink">
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      {children}
    </div>
  );
}
