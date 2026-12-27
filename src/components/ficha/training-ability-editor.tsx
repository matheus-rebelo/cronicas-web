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
  const shownEntries = entries.length === 0 && initialSlots > 0
    ? Array.from({ length: initialSlots }, () => ({ track: "", name: "" }))
    : entries;

  function update(index: number, key: "track" | "name", value: string) {
    onChange?.(shownEntries.map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry));
  }

  return (
    <div className="space-y-3">
      {shownEntries.length === 0 ? <p className="text-xs text-[var(--muted)]">Nenhuma habilidade de treinamento registrada.</p> : null}
      {shownEntries.map((entry, index) => (
        <div key={index} className="grid gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-2">
          <CatalogSelectField id={`training-track-${index}`} label="Trilha" value={entry.track} options={trackOptions} onChange={readOnly ? undefined : (value) => update(index, "track", value)} readOnly={readOnly} />
          <CatalogSelectField id={`training-ability-${index}`} label="Habilidade" value={entry.name} options={abilityOptions} onChange={readOnly ? undefined : (value) => update(index, "name", value)} readOnly={readOnly} />
          {!readOnly ? <button type="button" onClick={() => onChange?.(shownEntries.filter((_, entryIndex) => entryIndex !== index))} className="text-left text-xs text-red-300 hover:text-red-200">Remover habilidade</button> : null}
        </div>
      ))}
      {!readOnly ? <button type="button" onClick={() => onChange?.([...shownEntries, { track: "", name: "" }])} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)]">Adicionar habilidade de treinamento</button> : null}
    </div>
  );
}
