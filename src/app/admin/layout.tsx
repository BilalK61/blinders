import type { Metadata } from "next";
import { fontClasses } from "../fonts";
import "../globals.css";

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

/** Root layout of the admin panel (the website has its own in app/[lang]). Always Dutch. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    // The theme script sets data attributes on <html> before hydration.
    <html lang="nl" suppressHydrationWarning className={fontClasses}>
      <body className="flex min-h-full flex-col">
        <div className="admin-ui flex min-h-dvh flex-col bg-a-bg font-sans text-a-ink">
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
          {children}
        </div>
      </body>
    </html>
  );
}
