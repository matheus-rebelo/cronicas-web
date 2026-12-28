"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction } from "@/app/login/actions";

export function RecoveryForm() {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, {
    message: null,
    error: null,
  });

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <label className="block text-sm" htmlFor="recovery-email">
        E-mail da conta
        <input
          id="recovery-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          inputMode="email"
          className="mt-2 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
      </label>
      {state.error ? <p role="alert" className="text-sm text-red-300">{state.error}</p> : null}
      {state.message ? <p role="status" className="text-sm text-emerald-200">{state.message}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#17150f] hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Enviar instruções"}
      </button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-[var(--accent)] hover:text-amber-200">Voltar ao login</Link>
      </p>
    </form>
  );
}
