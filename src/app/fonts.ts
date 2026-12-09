import { Archivo, Plus_Jakarta_Sans } from "next/font/google";

/** Fonts of the website and the admin panel; both root layouts use them. */
export const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

export const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const fontClasses = `${archivo.variable} ${jakarta.variable} antialiased`;
