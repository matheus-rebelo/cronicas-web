"use client";

import { DIE_CATALOG, INITIAL_ATTRIBUTE_DICE } from "../../data/rpg-catalogs";
import { DieIcon } from "./die-icon";
import type { DieValue } from "../../types/characters";

export function DieSelector({ label, value, onChange, disabled = false }: {
  label: string;
  value: string;
  onChange?: (value: DieValue) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div role="group" aria-label={`Dado de ${label}`} className="grid grid-cols-5 gap-1.5">
        {DIE_CATALOG.map((die) => {
          const selected = value === die.value;
          return (
            <button
              key={die.value}
              type="button"
              aria-pressed={selected}
              aria-label={`${die.value}${die.classification ? `, ${die.classification}` : ""}`}
              title={die.classification ? `${die.value}: ${die.classification}` : die.value}
              onClick={() => onChange?.(die.value)}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-md border px-1 py-1 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 ${selected ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]" : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--foreground)]"}`}
            >
              <DieIcon value={die.value} className="h-6 w-6" />
              <span className="font-semibold tabular-nums">{die.value}</span>
            </button>
          );
        })}
      </div>
      {value && !DIE_CATALOG.some((die) => die.value === value) ? (
        <p className="mt-1 text-xs text-amber-200">Valor anterior preservado: {value}</p>
      ) : null}
    </fieldset>
  );
}

export function AttributeDicePool({ values }: { values: Record<string, string> }) {
  const counts = new Map<string, number>();
  for (const value of Object.values(values)) counts.set(value, (counts.get(value) ?? 0) + 1);

  return (
    <div className="rounded-lg border border-[var(--border)] bg-black/10 p-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Dados iniciais · distribuição orientativa</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {INITIAL_ATTRIBUTE_DICE.map((die) => {
          const used = counts.get(die) ?? 0;
          return (
            <span key={die} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-2 py-1 text-xs" title={`${used} utilizados`}>
              <DieIcon value={die} className="h-5 w-5 text-[var(--accent)]" />
              <span className="font-semibold tabular-nums">{die}</span>
              <span className="text-[var(--muted)]">{used ? `${used} usado${used > 1 ? "s" : ""}` : "disponível"}</span>
            </span>
          );
        })}
        {[...counts.entries()].filter(([die]) => !INITIAL_ATTRIBUTE_DICE.includes(die as typeof INITIAL_ATTRIBUTE_DICE[number])).map(([die, used]) => (
          <span key={`other-${die}`} className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/30 px-2 py-1 text-xs text-amber-200">
            {DIE_CATALOG.some((known) => known.value === die) ? <DieIcon value={die as DieValue} className="h-5 w-5" /> : null}
            <span className="font-semibold tabular-nums">{die}</span><span>{used} selecionado{used > 1 ? "s" : ""}</span>
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-[var(--muted)]">A distribuição não bloqueia ajustes manuais do mestre.</p>
    </div>
  );
}

export function DiceReferencePool({ label, available, assigned }: { label: string; available: readonly string[]; assigned: readonly string[] }) {
  const pool = new Map<string, number>();
  const used = new Map<string, number>();
  available.forEach((die) => pool.set(die, (pool.get(die) ?? 0) + 1));
  assigned.forEach((die) => used.set(die, (used.get(die) ?? 0) + 1));
  const allDice = [...new Set([...pool.keys(), ...used.keys()])];

  return (
    <div className="rounded-lg border border-[var(--border)] bg-black/10 p-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {allDice.map((die) => {
          const poolCount = pool.get(die) ?? 0;
          const usedCount = used.get(die) ?? 0;
          return (
            <span key={die} className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${usedCount > poolCount ? "border-amber-300/40 text-amber-200" : "border-[var(--border)] text-[var(--muted)]"}`}>
              {DIE_CATALOG.some((known) => known.value === die) ? <DieIcon value={die as DieValue} className="h-5 w-5" /> : null}
              <span className="font-semibold tabular-nums">{die}</span>
              <span>{usedCount} usado{usedCount === 1 ? "" : "s"} / {poolCount} referência</span>
            </span>
          );
        })}
        {allDice.length === 0 ? <span className="text-xs text-[var(--muted)]">Nenhum dado disponível ou atribuído.</span> : null}
      </div>
      <p className="mt-2 text-xs text-[var(--muted)]">Referência informativa; não impede distribuição ou ajuste manual.</p>
    </div>
  );
}
