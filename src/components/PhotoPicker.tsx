"use client";

import { useEffect, useRef, useState } from "react";
import { fill } from "@/lib/fill";
import { Icon } from "./Icon";

/** A chosen photo, already made smaller, with a preview URL. */
export type PickedPhoto = { id: string; blob: Blob; url: string };

/** Longest side after shrinking: plenty to judge the work, a few hundred KB. */
const MAX_SIDE = 1600;

/** Draws the photo at most MAX_SIDE px wide or high and returns it as a JPEG. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#fff"; // transparent PNGs get a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/jpeg", 0.8),
  );
}

type Texts = {
  label: string;
  optional: string;
  hint: string;
  add: string;
  remove: string;
  preparing: string;
  tooMany: string;
  unreadable: string;
};

export function PhotoPicker({
  photos,
  onChange,
  onBusyChange,
  max,
  t,
}: {
  photos: PickedPhoto[];
  onChange: (photos: PickedPhoto[]) => void;
  /** True while photos are being made smaller; the form waits for it. */
  onBusyChange: (busy: boolean) => void;
  max: number;
  t: Texts;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Free the preview URLs when the form goes away.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => latest.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.currentTarget.files ?? []);
    e.currentTarget.value = ""; // picking the same file again still fires change
    if (!files.length) return;

    setError(null);
    const room = max - photos.length;
    if (files.length > room) setError(fill(t.tooMany, { max: String(max) }));

    setBusy(true);
    onBusyChange(true);
    const added: PickedPhoto[] = [];
    for (const file of files.slice(0, Math.max(room, 0))) {
      try {
        const blob = await shrink(file);
        added.push({ id: crypto.randomUUID(), blob, url: URL.createObjectURL(blob) });
      } catch {
        setError(fill(t.unreadable, { name: file.name }));
      }
    }
    setBusy(false);
    onBusyChange(false);
    if (added.length) onChange([...photos, ...added]);
  }

  function remove(photo: PickedPhoto) {
    URL.revokeObjectURL(photo.url);
    onChange(photos.filter((p) => p.id !== photo.id));
    setError(null);
    inputRef.current?.focus();
  }

  return (
    <fieldset aria-describedby={`fotos-hint${error ? " fotos-error" : ""}`}>
      <legend className="text-sm font-semibold text-ink">
        {t.label} <span className="font-normal text-muted">({t.optional})</span>
      </legend>
      <p id="fotos-hint" className="mt-1 text-sm text-muted">
        {fill(t.hint, { max: String(max) })}
      </p>

      <div className="mt-3 flex flex-wrap gap-3">
        {photos.map((p, i) => (
          <div key={p.id} className="enter relative size-24 overflow-hidden rounded-sm border border-line bg-mist">
            {/* Local preview of a blob URL: next/image can't optimise it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" className="size-full object-cover" />
            <button
              type="button"
              onClick={() => remove(p)}
              aria-label={fill(t.remove, { n: String(i + 1) })}
              className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-navy-deep/85 text-white transition hover:bg-navy-deep"
            >
              <Icon name="close" className="size-3.5" />
            </button>
          </div>
        ))}

        {photos.length < max && (
          <label
            className={`flex size-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border border-dashed border-line bg-paper text-center text-xs font-semibold text-navy transition-colors hover:border-navy has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-navy ${
              busy ? "cursor-wait opacity-70" : ""
            }`}
          >
            <Icon name="plus" className="size-5" />
            <span className="px-1">{busy ? t.preparing : t.add}</span>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              disabled={busy}
              onChange={onPick}
              className="sr-only"
            />
          </label>
        )}
      </div>

      <p role="status" className="sr-only">
        {busy ? t.preparing : ""}
      </p>
      {error && (
        <p id="fotos-error" className="enter-fade mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
