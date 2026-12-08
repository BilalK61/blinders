"use client";

import Link from "next/link";
import { useTransition } from "react";
import { moveService, setServiceVisible } from "@/app/admin/actions";
import { Icon } from "@/components/Icon";
import { buttonSmall, iconButton } from "./ui";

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
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={pending || first}
        onClick={() => start(() => moveService(id, "up"))}
        aria-label={`${title} omhoog`}
        title="Omhoog"
        className={iconButton}
      >
        <Icon name="chevron" className="size-4 rotate-180" />
      </button>
      <button
        type="button"
        disabled={pending || last}
        onClick={() => start(() => moveService(id, "down"))}
        aria-label={`${title} omlaag`}
        title="Omlaag"
        className={iconButton}
      >
        <Icon name="chevron" className="size-4" />
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => setServiceVisible(id, !visible))}
        className={buttonSmall}
      >
        {visible ? "Verbergen" : "Tonen"}
      </button>
      <Link href={`/admin/diensten/${id}`} className={buttonSmall}>
        Bewerken
      </Link>
    </div>
  );
}
