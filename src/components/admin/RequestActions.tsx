"use client";

import { useTransition } from "react";
import { deleteRequest, setRequestHandled } from "@/app/admin/actions";
import { Icon } from "@/components/Icon";
import { buttonSmall, iconButtonDanger } from "./ui";

export function RequestActions({ id, handled, label }: { id: string; handled: boolean; label: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => setRequestHandled(id, !handled))}
        className={buttonSmall}
      >
        {!handled && <Icon name="check" className="size-4" />}
        {handled ? "Terug naar open" : "Afgehandeld"}
      </button>
      <button
        type="button"
        disabled={pending}
        aria-label={`Aanvraag van ${label} verwijderen`}
        title="Verwijderen"
        onClick={() => {
          if (confirm("Deze aanvraag definitief verwijderen? Dit kan niet ongedaan worden gemaakt.")) {
            start(() => deleteRequest(id));
          }
        }}
        className={iconButtonDanger}
      >
        <Icon name="trash" className="size-4" />
      </button>
    </div>
  );
}
