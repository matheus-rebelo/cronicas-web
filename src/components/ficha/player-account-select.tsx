"use client";

import { useMemo, useState } from "react";
import { filterPlayerAccountOptions, playerAccountOptionLabel } from "@/lib/characters/player-account-options";
import type { CharacterProfileOption } from "@/types/characters";

export function PlayerAccountSelect({
  value,
  options,
  onChange,
  disabled = false,
}: {
  value: string;
  options: readonly CharacterProfileOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const [search, setSearch] = useState("");
  const selected = options.find((option) => option.id === value);
  const filtered = useMemo(() => filterPlayerAccountOptions(options, search, value), [options, search, value]);

  return (
    <div className="space-y-2">
      <label className="block text-sm">
        Pesquisar jogador por nome ou e-mail
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          disabled={disabled}
          placeholder="Nome ou e-mail"
          className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-sm outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-50"
        />
      </label>
      <label className="block text-sm">
        Conta de jogador vinculada
        <select
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-50"
        >
          <option value="">Sem vínculo</option>
          {filtered.map((account) => <option key={account.id} value={account.id}>{playerAccountOptionLabel(account)}</option>)}
          {value && !filtered.some((account) => account.id === value) && selected ? <option value={value}>{playerAccountOptionLabel(selected)}</option> : null}
        </select>
      </label>
      {selected ? <p className="text-xs text-[var(--muted)]" aria-live="polite">
        Atualmente vinculado a <strong className="text-[var(--foreground)]">{playerAccountOptionLabel(selected)}</strong>.
      </p> : null}
    </div>
  );
}
