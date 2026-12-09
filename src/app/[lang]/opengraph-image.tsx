import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";

// Share preview (WhatsApp, LinkedIn, Facebook…) for the homepage and the pages
// below it that don't set their own; service pages use their own photo.
export const alt = "Blinders Schoonmaakdiensten B.V. — professionele schoonmaak voor bedrijven";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = getDictionary(isLocale(lang) ? lang : "nl");
  const [logo, photo] = await Promise.all([
    readFile(join(process.cwd(), "public/brand/wordmark-light.png")),
    readFile(join(process.cwd(), "public/photos/hero.jpg")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#000a32" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders <img> */}
        <img
          src={photoSrc}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            backgroundImage: "linear-gradient(90deg, rgb(0,10,50) 0%, rgba(0,10,50,0.92) 50%, rgba(0,10,50,0.4) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            display: "flex",
            backgroundImage: "linear-gradient(90deg, #b48246, #f0d296 55%, #c9a04e)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 80px",
            width: 900,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders <img> */}
          <img src={logoSrc} alt="" width={520} height={127} />
          <div style={{ marginTop: 18, fontSize: 22, letterSpacing: 4, color: "#f0d296", display: "flex" }}>
            SCHOONMAAKDIENSTEN B.V.
          </div>
          <div style={{ marginTop: 44, fontSize: 52, fontWeight: 700, lineHeight: 1.15, color: "white", display: "flex" }}>
            {t.meta.ogTitle}
          </div>
          <div style={{ marginTop: 22, fontSize: 26, color: "#b7c3d3", display: "flex" }}>
            {t.meta.ogServices}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
