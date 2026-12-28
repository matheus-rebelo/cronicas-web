"use client";

import { useActionState } from "react";
import { updatePasswordAction } from "@/app/login/actions";

export function UpdatePasswordForm() {
  const [state, formAction, pending] = useActionState(updatePasswordAction, { error: null });

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <label className="block text-sm" htmlFor="new-password">
        Nova senha
        <input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          className="mt-2 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
      </label>
      <label className="block text-sm" htmlFor="confirm-password">
        Confirmar senha
        <input
          id="confirm-password"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
          className="mt-2 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
      </label>
      {state.error ? <p role="alert" className="text-sm text-red-300">{state.error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#17150f] hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Atualizando…" : "Atualizar senha"}
      </button>
    </form>
  );
}
