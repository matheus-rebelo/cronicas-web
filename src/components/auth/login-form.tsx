"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction } from "@/app/login/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, { error: null });

  return (
    <form action={formAction} className="mt-7 space-y-4">
      <label className="block text-sm" htmlFor="email">
        E-mail
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-2 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
      </label>
      <label className="block text-sm" htmlFor="password">
        Senha
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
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
        {pending ? "Verificando…" : "Entrar"}
      </button>
      <p className="text-center text-sm">
        <Link href="/login/recuperar" className="text-[var(--accent)] hover:text-amber-200">
          Esqueci minha senha
        </Link>
      </p>
    </form>
  );
}
