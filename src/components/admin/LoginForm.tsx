"use client";

import { signIn } from "@/app/admin/actions";
import { useFormAction } from "./useFormAction";
import { alertError, button, input, label } from "./ui";

export function LoginForm() {
  const { state, pending, onSubmit } = useFormAction(signIn);
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className={label}>
          E-mailadres
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={input} />
      </div>
      <div>
        <label htmlFor="password" className={label}>
          Wachtwoord
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={input}
        />
      </div>
      {state?.error && (
        <p role="alert" className={alertError}>
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${button} w-full`}>
        {pending ? "Bezig met inloggen…" : "Inloggen"}
      </button>
    </form>
  );
}
