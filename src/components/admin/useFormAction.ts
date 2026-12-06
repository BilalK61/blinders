"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/admin/actions";

/**
 * useActionState for a form, submitted through onSubmit instead of the
 * `action` prop, so React doesn't clear the fields when saving fails.
 */
export function useFormAction(fn: (prev: FormState, data: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState(fn, null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, pending, onSubmit };
}
