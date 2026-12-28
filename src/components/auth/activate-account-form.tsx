"use client";

import { useActionState } from "react";
import { activatePlayerAccountAction } from "@/app/login/ativar/actions";

export function ActivateAccountForm({ initialDisplayName, sessionConflict }: { initialDisplayName: string; sessionConflict: boolean }) {
  const [state, formAction, pending] = useActionState(activatePlayerAccountAction, { error: null });

  return (
    <>
      {sessionConflict ? <p role="status" className="mt-4 rounded-md border border-amber-700/50 bg-amber-950/20 p-3 text-sm text-amber-100">
        Este navegador tinha outra conta conectada. O convite foi validado e esta sessão agora corresponde à conta convidada; confirme o nome antes de continuar.
      </p> : null}
      <form action={formAction} className="mt-6 space-y-4">
        <label className="block text-sm" htmlFor="activation-display-name">Nome de exibição
          <input id="activation-display-name" name="displayName" required maxLength={120} autoComplete="name" defaultValue={initialDisplayName} className="mt-2 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
        </label>
        <label className="block text-sm" htmlFor="activation-password">Defina sua senha
          <input id="activation-password" name="password" type="password" required autoComplete="new-password" className="mt-2 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
        </label>
        <label className="block text-sm" htmlFor="activation-confirmation">Confirme a senha
          <input id="activation-confirmation" name="confirmation" type="password" required autoComplete="new-password" className="mt-2 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
        </label>
        {state.error ? <p role="alert" className="text-sm text-red-300">{state.error}</p> : null}
        <button type="submit" disabled={pending} className="w-full rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#17150f] hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
          {pending ? "Configurando conta…" : "Concluir ativação"}
        </button>
      </form>
    </>
  );
}
