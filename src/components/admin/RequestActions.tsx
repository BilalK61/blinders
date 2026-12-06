"use client";

import { useTransition } from "react";
import { deleteRequest, setRequestHandled } from "@/app/admin/actions";
import { buttonDanger, buttonQuiet } from "./ui";

export function RequestActions({ id, handled }: { id: string; handled: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => setRequestHandled(id, !handled))}
        className={buttonQuiet}
      >
        {handled ? "Terugzetten naar open" : "Markeer als afgehandeld"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm("Deze aanvraag definitief verwijderen? Dit kan niet ongedaan worden gemaakt.")) {
            start(() => deleteRequest(id));
          }
        }}
        className={buttonDanger}
      >
        Verwijderen
      </button>
    </div>
  );
}
