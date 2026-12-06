"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { deleteService, saveService } from "@/app/admin/actions";
import type { DienstRow } from "@/lib/content";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { button, buttonDanger, buttonQuiet, card, input, label } from "./ui";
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
    <form onSubmit={onSubmit} className={`${card} mt-8 grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_20rem]`}>
      <input type="hidden" name="id" value={service?.id ?? ""} />
      <input type="hidden" name="foto_url" value={photo} />

      <div className="space-y-5">
        <div>
          <label htmlFor="titel" className={label}>
            Titel
          </label>
          <input id="titel" name="titel" required maxLength={100} defaultValue={service?.titel} className={input} />
        </div>
        <div>
          <label htmlFor="tekst" className={label}>
            Tekst
          </label>
          <textarea
            id="tekst"
            name="tekst"
            required
            maxLength={2000}
            rows={5}
            defaultValue={service?.tekst}
            className={`${input} h-auto py-2.5`}
          />
        </div>
        <div>
          <label htmlFor="onderdelen" className={label}>
            Onderdelen <span className="font-normal text-muted">(optioneel, één per regel)</span>
          </label>
          <textarea
            id="onderdelen"
            name="onderdelen"
            rows={4}
            maxLength={2000}
            defaultValue={service?.onderdelen?.join("\n")}
            placeholder={"Kantoren\nBedrijfspanden"}
            aria-describedby="onderdelen-hint"
            className={`${input} h-auto py-2.5`}
          />
          <p id="onderdelen-hint" className="mt-1.5 text-sm text-muted">
            Staan als lijst onder &ldquo;Wat we doen&rdquo; op de pagina van deze dienst.
          </p>
        </div>
        <div>
          <label htmlFor="beschrijving" className={label}>
            Uitgebreide beschrijving <span className="font-normal text-muted">(optioneel)</span>
          </label>
          <textarea
            id="beschrijving"
            name="beschrijving"
            rows={6}
            maxLength={5000}
            defaultValue={service?.beschrijving ?? ""}
            aria-describedby="beschrijving-hint"
            className={`${input} h-auto py-2.5`}
          />
          <p id="beschrijving-hint" className="mt-1.5 text-sm text-muted">
            Alleen op de pagina van deze dienst. Laat een lege regel tussen alinea&rsquo;s.
          </p>
        </div>
        <div>
          <label htmlFor="foto_alt" className={label}>
            Beschrijving van de foto
          </label>
          <input
            id="foto_alt"
            name="foto_alt"
            maxLength={300}
            defaultValue={service?.foto_alt}
            placeholder="Bijvoorbeeld: Medewerker reinigt een winkelruit"
            aria-describedby="foto_alt-hint"
            className={input}
          />
          <p id="foto_alt-hint" className="mt-1.5 text-sm text-muted">
            Voor bezoekers die de foto niet kunnen zien, en voor Google.
          </p>
        </div>
        <label className="flex items-center gap-3 text-[15px]">
          <input
            type="checkbox"
            name="zichtbaar"
            defaultChecked={service?.zichtbaar ?? true}
            className="size-4 accent-navy"
          />
          Tonen op de website
        </label>
      </div>

      <fieldset>
        <legend className={label}>Foto</legend>
        <div className="relative mt-1.5 aspect-[3/2] overflow-hidden rounded-md bg-mist">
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
          <p role="alert" className="mt-2 text-sm text-error">
            {uploadError}
          </p>
        )}
        <label htmlFor="standaardfoto" className="mt-4 block text-sm text-muted">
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

      <div className="flex flex-wrap items-center gap-4 lg:col-span-2">
        <button type="submit" disabled={pending || uploading} className={button}>
          {pending ? "Bezig met opslaan…" : service ? "Opslaan" : "Dienst toevoegen"}
        </button>
        <p role="status" className="text-sm">
          {state?.ok && <span className="font-semibold text-navy">Opgeslagen. De website is bijgewerkt.</span>}
          {state?.error && <span className="text-error">{state.error}</span>}
        </p>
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
