"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { deleteService, saveService } from "@/app/admin/actions";
import type { DienstRow } from "@/lib/content";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { alertError, alertSuccess, button, buttonDanger, buttonQuiet, card, cardTitle, hint, input, label } from "./ui";
import { useFormAction } from "./useFormAction";

/** Photos that come with the site, in public/photos. */
const builtInPhotos = [
  { src: "/photos/algemeen.jpg", label: "Kantoor schoonmaken" },
  { src: "/photos/glas.jpg", label: "Glazenwasser" },
  { src: "/photos/bouw.jpg", label: "Renovatie" },
  { src: "/photos/gevel.jpg", label: "Hogedrukreiniger" },
  { src: "/photos/specialistisch.jpg", label: "Borstel op betonvloer" },
  { src: "/photos/hero.jpg", label: "Glazenwassers op hoogwerker" },
];

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ServiceForm({ service }: { service?: DienstRow }) {
  const { state, pending, onSubmit } = useFormAction(saveService);
  const [photo, setPhoto] = useState(service?.foto_url ?? builtInPhotos[0].src);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, startUpload] = useTransition();
  const [deleting, startDelete] = useTransition();
  const [tab, setTab] = useState<"nl" | "en">("nl");

  function upload(file: File) {
    setUploadError(null);
    if (!TYPES.includes(file.type)) return setUploadError("Kies een JPG-, PNG- of WebP-bestand.");
    if (file.size > MAX_BYTES) return setUploadError("De foto is groter dan 5 MB. Kies een kleinere foto.");

    startUpload(async () => {
      const supabase = supabaseBrowser();
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `diensten/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("fotos").upload(path, file, { contentType: file.type });
      if (error) {
        console.error(error);
        setUploadError("Uploaden is niet gelukt. Probeer het opnieuw.");
        return;
      }
      setPhoto(supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl);
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <input type="hidden" name="id" value={service?.id ?? ""} />
      <input type="hidden" name="foto_url" value={photo} />

      <section
        style={{ "--i": 1 } as React.CSSProperties}
        className={`a-rise ${card} p-5 sm:p-6`}
        aria-labelledby="inhoud-title"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-a-border">
          <h2 id="inhoud-title" className={`${cardTitle} pb-3`}>
            Inhoud
          </h2>
          {/* Both panels stay in the form, so both languages are saved together. */}
          <div role="tablist" aria-label="Taal" className="flex gap-6">
            {(["nl", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                id={`tab-${l}`}
                aria-selected={tab === l}
                aria-controls={`panel-${l}`}
                onClick={() => setTab(l)}
                className={`-mb-px border-b-[3px] pb-3 text-sm font-semibold transition-colors ${
                  tab === l ? "border-a-accent text-a-ink" : "border-transparent text-a-muted hover:text-a-ink"
                }`}
              >
                {l === "nl" ? "Nederlands" : "English"}
              </button>
            ))}
          </div>
        </div>

        <LangFields lang="nl" hidden={tab !== "nl"} service={service} />
        <LangFields lang="en" hidden={tab !== "en"} service={service} />

        <label className="mt-5 flex min-h-11 items-center gap-3 border-t border-a-border pt-5 text-[15px] text-a-ink">
          <input
            type="checkbox"
            name="zichtbaar"
            defaultChecked={service?.zichtbaar ?? true}
            className="size-5 accent-(--a-accent)"
          />
          Tonen op de website
        </label>
      </section>

      <fieldset
        style={{ "--i": 2 } as React.CSSProperties}
        className={`a-rise ${card} p-5 sm:p-6`}
      >
        <legend className="sr-only">Foto</legend>
        <p aria-hidden="true" className={cardTitle}>
          Foto
        </p>
        <div className="relative mt-4 aspect-[3/2] overflow-hidden rounded-a bg-a-bg">
          <Image src={photo} alt="" fill sizes="320px" className="object-cover" />
        </div>
        <label className={`${buttonQuiet} mt-3 w-full cursor-pointer`}>
          {uploading ? "Bezig met uploaden…" : "Eigen foto uploaden"}
          <input
            type="file"
            accept={TYPES.join(",")}
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = "";
            }}
          />
        </label>
        {uploadError && (
          <p role="alert" className={`${alertError} mt-3`}>
            {uploadError}
          </p>
        )}
        <label htmlFor="standaardfoto" className={`${label} mt-5 block`}>
          Of kies een standaardfoto
        </label>
        <select
          id="standaardfoto"
          value={builtInPhotos.some((p) => p.src === photo) ? photo : ""}
          onChange={(e) => e.target.value && setPhoto(e.target.value)}
          className={input}
        >
          <option value="">Eigen foto</option>
          {builtInPhotos.map((p) => (
            <option key={p.src} value={p.src}>
              {p.label}
            </option>
          ))}
        </select>
      </fieldset>

      <div
        style={{ "--i": 3 } as React.CSSProperties}
        className={`a-rise ${card} flex flex-wrap items-center gap-4 p-4 sm:px-6 lg:col-span-2`}
      >
        <button type="submit" disabled={pending || uploading} className={button}>
          {pending ? "Bezig met opslaan…" : service ? "Opslaan" : "Dienst toevoegen"}
        </button>
        <div role="status">
          {state?.ok && <p className={alertSuccess}>Opgeslagen. De website is bijgewerkt.</p>}
          {state?.error && <p className={alertError}>{state.error}</p>}
        </div>
        {service && (
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              if (confirm(`"${service.titel}" definitief verwijderen? Dit kan niet ongedaan worden gemaakt.`)) {
                startDelete(() => deleteService(service.id));
              }
            }}
            className={`${buttonDanger} ml-auto`}
          >
            Dienst verwijderen
          </button>
        )}
      </div>
    </form>
  );
}

/** The texts of a service in one language; English fields end in _en. */
function LangFields({ lang, hidden, service }: { lang: "nl" | "en"; hidden: boolean; service?: DienstRow }) {
  const en = lang === "en";
  const n = (name: string) => (en ? `${name}_en` : name);
  const id = (name: string) => `${name}-${lang}`;
  const value = (name: keyof DienstRow) => {
    const v = service?.[(en ? `${name}_en` : name) as keyof DienstRow];
    return Array.isArray(v) ? v.join("\n") : typeof v === "string" ? v : "";
  };
  const optional = <span className="font-normal text-a-muted">(optioneel)</span>;
  const fallback = en ? <span className="font-normal text-a-muted">(leeg = Nederlandse tekst)</span> : null;

  return (
    <div id={`panel-${lang}`} role="tabpanel" aria-labelledby={`tab-${lang}`} hidden={hidden} className="mt-5 space-y-5">
      {en && (
        <p className={hint}>
          Vul de Engelse teksten in voor de Engelse website (/en). Laat u een veld leeg, dan staat daar de
          Nederlandse tekst.
        </p>
      )}
      <div>
        <label htmlFor={id("titel")} className={label}>
          Titel {fallback}
        </label>
        <input id={id("titel")} name={n("titel")} required={!en} maxLength={100} defaultValue={value("titel")} className={input} />
      </div>
      {en && (
        <div>
          <label htmlFor="slug_en" className={label}>
            Adres <span className="font-normal text-a-muted">(leeg = gemaakt van de Engelse titel)</span>
          </label>
          <div className="mt-1.5 flex items-center gap-2 text-sm text-a-muted">
            <span className="shrink-0">/en/services/</span>
            <input
              id="slug_en"
              name="slug_en"
              maxLength={60}
              pattern="[a-z0-9-]+"
              defaultValue={service?.slug_en ?? ""}
              aria-describedby="slug_en-hint"
              className={`${input} mt-0`}
            />
          </div>
          <p id="slug_en-hint" className={hint}>
            Kleine letters, cijfers en streepjes. Pas dit liever niet meer aan als de pagina online staat.
          </p>
        </div>
      )}
      <div>
        <label htmlFor={id("tekst")} className={label}>
          Korte tekst {fallback}
        </label>
        <textarea
          id={id("tekst")}
          name={n("tekst")}
          required={!en}
          maxLength={2000}
          rows={3}
          defaultValue={value("tekst")}
          className={`${input} h-auto py-2.5`}
        />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor={id("onderdelen")} className={label}>
            Werkzaamheden {optional}
          </label>
          <textarea
            id={id("onderdelen")}
            name={n("onderdelen")}
            rows={5}
            defaultValue={value("onderdelen")}
            placeholder={en ? "Offices\nWashrooms" : "Kantoren\nSanitair"}
            aria-describedby={id("onderdelen-hint")}
            className={`${input} h-auto py-2.5`}
          />
          <p id={id("onderdelen-hint")} className={hint}>
            Eén per regel, hoogstens 12.
          </p>
        </div>
        <div>
          <label htmlFor={id("voordelen")} className={label}>
            Voordelen {optional}
          </label>
          <textarea
            id={id("voordelen")}
            name={n("voordelen")}
            rows={5}
            defaultValue={value("voordelen")}
            aria-describedby={id("voordelen-hint")}
            className={`${input} h-auto py-2.5`}
          />
          <p id={id("voordelen-hint")} className={hint}>
            Eén per regel, hoogstens 8.
          </p>
        </div>
      </div>
      <div>
        <label htmlFor={id("beschrijving")} className={label}>
          Uitgebreide beschrijving {optional}
        </label>
        <textarea
          id={id("beschrijving")}
          name={n("beschrijving")}
          rows={6}
          maxLength={5000}
          defaultValue={value("beschrijving")}
          aria-describedby={id("beschrijving-hint")}
          className={`${input} h-auto py-2.5`}
        />
        <p id={id("beschrijving-hint")} className={hint}>
          Staat onder de werkzaamheden. Laat een lege regel tussen alinea&rsquo;s.
        </p>
      </div>
      <div>
        <label htmlFor={id("foto_alt")} className={label}>
          Beschrijving van de foto
        </label>
        <input
          id={id("foto_alt")}
          name={n("foto_alt")}
          maxLength={300}
          defaultValue={value("foto_alt")}
          placeholder={en ? "For example: Worker cleaning a shop window" : "Bijvoorbeeld: Medewerker reinigt een winkelruit"}
          aria-describedby={id("foto_alt-hint")}
          className={input}
        />
        <p id={id("foto_alt-hint")} className={hint}>
          Voor bezoekers die de foto niet kunnen zien, en voor Google.
        </p>
      </div>
      <fieldset className="space-y-5 rounded-a border border-a-border p-4">
        <legend className="px-1 text-sm font-semibold text-a-ink">Google {optional}</legend>
        <div>
          <label htmlFor={id("seo_titel")} className={label}>
            Titel in Google
          </label>
          <input id={id("seo_titel")} name={n("seo_titel")} maxLength={70} defaultValue={value("seo_titel")} className={input} />
        </div>
        <div>
          <label htmlFor={id("seo_omschrijving")} className={label}>
            Omschrijving in Google
          </label>
          <textarea
            id={id("seo_omschrijving")}
            name={n("seo_omschrijving")}
            maxLength={160}
            rows={2}
            defaultValue={value("seo_omschrijving")}
            className={`${input} h-auto py-2.5`}
          />
        </div>
        <p className={hint}>Leeg laten mag: dan maken we ze van de titel en de korte tekst.</p>
      </fieldset>
    </div>
  );
}
