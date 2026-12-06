"use client";

import Link from "next/link";
import { useTransition } from "react";
import { moveService, setServiceVisible } from "@/app/admin/actions";
import { buttonQuiet } from "./ui";

export function ServiceRowActions({
  id,
  title,
  visible,
  first,
  last,
}: {
  id: string;
  title: string;
  visible: boolean;
  first: boolean;
  last: boolean;
}) {
  const [pending, start] = useTransition();
  return (
    <div className="flex shrink-0 flex-wrap gap-2">
      <button
        type="button"
        disabled={pending || first}
        onClick={() => start(() => moveService(id, "up"))}
        aria-label={`${title} omhoog`}
        className={`${buttonQuiet} px-3`}
      >
        ↑
      </button>
      <button
        type="button"
        disabled={pending || last}
        onClick={() => start(() => moveService(id, "down"))}
        aria-label={`${title} omlaag`}
        className={`${buttonQuiet} px-3`}
      >
        ↓
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => setServiceVisible(id, !visible))}
        className={buttonQuiet}
      >
        {visible ? "Verbergen" : "Tonen"}
      </button>
      <Link href={`/admin/diensten/${id}`} className={buttonQuiet}>
        Bewerken
      </Link>
    </div>
  );
}
