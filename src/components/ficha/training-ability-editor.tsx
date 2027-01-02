"use client";

import { useMemo, useState } from "react";
import { CatalogSelectField, type CatalogOption } from "@/components/ficha/catalog-select-field";
import type { ManualTrainingAbility } from "@/types/characters";

export function TrainingAbilityEditor({
  entries,
  trackOptions,
  abilityOptions,
  onChange,
  readOnly = false,
  initialSlots = 0,
}: {
  entries: ManualTrainingAbility[];
  trackOptions: readonly CatalogOption[];
  abilityOptions: readonly CatalogOption[];
  onChange?: (entries: ManualTrainingAbility[]) => void;
  readOnly?: boolean;
  initialSlots?: number;
}) {
  const [levelFilter, setLevelFilter] = useState("all");
  const shownEntries = entries.length === 0 && initialSlots > 0
    ? Array.from({ length: initialSlots }, () => ({ track: "", name: "" }))
    : entries;
  const selectedCount = entries.filter((entry) => entry.name.trim().length > 0).length;
  const levels = useMemo(
    () => [...new Set(abilityOptions.flatMap((option) => option.level === undefined ? [] : [option.level]))].sort((a, b) => a - b),
    [abilityOptions],
  );

  function update(index: number, key: "track" | "name", value: string) {
    onChange?.(shownEntries.map((entry, entryIndex) => {
      if (entryIndex !== index) return entry;
      if (key === "name") {
        const selectedAbility = abilityOptions.find((option) => option.value === value || option.aliases?.includes(value));
        if (selectedAbility) return { ...entry, name: selectedAbility.value, track: selectedAbility.trackId ?? entry.track };
      }
      return { ...entry, [key]: value };
    }));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
        <p>Habilidades selecionadas: <span className="font-semibold tabular-nums text-[var(--foreground)]">{selectedCount}</span>. Orientação inicial: três; escolhas adicionais e alterações manuais continuam permitidas.</p>
        {levels.length > 0 ? <label>Filtrar por nível
          <select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)} className="ml-2 min-h-11 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)]">
            <option value="all">Todos</option>
            {levels.map((level) => <option key={level} value={String(level)}>Nível {level}</option>)}
          </select>
        </label> : null}
      </div>
      {shownEntries.length === 0 ? <p className="text-xs text-[var(--muted)]">Nenhuma habilidade de treinamento registrada.</p> : null}
      {shownEntries.map((entry, index) => {
        const selectedAbility = abilityOptions.find((option) => option.value === entry.name || option.aliases?.includes(entry.name));
        const selectedTrack = trackOptions.find((option) => option.value === entry.track || option.aliases?.includes(entry.track));
        const filteredOptions = abilityOptions.filter((option) => {
          const matchesTrack = !selectedTrack || option.trackId === selectedTrack.value;
          const matchesLevel = levelFilter === "all" || String(option.level ?? "") === levelFilter;
          return matchesTrack && matchesLevel;
        });
        const selectionOptions = selectedAbility && !filteredOptions.some((option) => option.value === selectedAbility.value)
          ? [...filteredOptions, selectedAbility]
          : filteredOptions;

        return (
          <div key={index} className="grid gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-2">
            <CatalogSelectField
              id={`training-track-${index}`}
              label="Trilha (categoria)"
              value={entry.track}
              options={trackOptions}
              onChange={readOnly ? undefined : (value) => update(index, "track", value)}
              readOnly={readOnly}
            />
            <div>
              <CatalogSelectField
                id={`training-ability-${index}`}
                label="Habilidade"
                value={entry.name}
                options={selectionOptions}
                onChange={readOnly ? undefined : (value) => update(index, "name", value)}
                readOnly={readOnly}
              />
              {selectedAbility ? <p className="mt-1 text-xs text-[var(--muted)]">
                {selectedAbility.group} · Nível {selectedAbility.level}
                {selectedAbility.cost ? ` · ${selectedAbility.cost}` : selectedAbility.type === "passiva" ? " · Passiva" : ""}
              </p> : null}
            </div>
            {!readOnly ? <button type="button" onClick={() => onChange?.(shownEntries.filter((_, entryIndex) => entryIndex !== index))} className="min-h-11 rounded px-2 text-left text-xs text-red-300 hover:text-red-200">Remover habilidade</button> : null}
          </div>
        );
      })}
      {!readOnly ? <button type="button" onClick={() => onChange?.([...shownEntries, { track: "", name: "" }])} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)]">Adicionar habilidade de treinamento</button> : null}
    </div>
  );
}
