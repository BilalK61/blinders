import type { Metadata } from "next";
import { Archivo, Plus_Jakarta_Sans } from "next/font/google";
import { company, siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Blinders Schoonmaakdiensten BV — Professionele schoonmaak voor bedrijven",
  description:
    "Algemene schoonmaak, glasbewassing, bouw- en opleveringsschoonmaak, gevel- en hogedrukreiniging en specialistische reiniging. Vraag vrijblijvend een offerte aan bij Blinders Schoonmaakdiensten.",
  openGraph: { type: "website", locale: "nl_NL", siteName: company.name },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="nl"
      // RevealObserver adds .reveal-ready to <html> on the client.
      suppressHydrationWarning
      className={`${archivo.variable} ${jakarta.variable} antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
