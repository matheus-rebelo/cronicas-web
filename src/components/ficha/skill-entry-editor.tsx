import { CatalogSelectField, type CatalogOption } from "@/components/ficha/catalog-select-field";
import { DieSelector } from "@/components/ficha/die-selector";
import type { ManualSkillEntry } from "@/types/characters";

export function SkillEntryEditor({
  label,
  entries,
  options,
  onChange,
  readOnly = false,
  guidance,
  initialSlots = 0,
}: {
  label: string;
  entries: ManualSkillEntry[];
  options: readonly CatalogOption[];
  onChange?: (entries: ManualSkillEntry[]) => void;
  readOnly?: boolean;
  guidance?: string;
  initialSlots?: number;
}) {
  const shownEntries = entries.length === 0 && initialSlots > 0
    ? Array.from({ length: initialSlots }, () => ({ name: "", die: "" }))
    : entries;

  function update(index: number, key: "name" | "die", value: string) {
    onChange?.(shownEntries.map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry));
  }

  return (
    <div className="space-y-3 rounded-lg border border-[var(--border)] bg-black/10 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">{label}</h4>
        {!readOnly ? (
          <button type="button" onClick={() => onChange?.([...shownEntries, { name: "", die: "" }])} className="min-h-11 rounded px-2 text-xs text-[var(--accent)] hover:text-amber-200">Adicionar perícia</button>
        ) : null}
      </div>
      {guidance ? <p className="text-xs leading-5 text-[var(--muted)]">{guidance}</p> : null}
      {shownEntries.length === 0 ? <p className="text-xs text-[var(--muted)]">Nenhuma perícia registrada.</p> : null}
      {shownEntries.map((entry, index) => (
        <div key={index} className="grid gap-3 rounded-md border border-[var(--border)]/70 p-3 lg:grid-cols-[minmax(0,1fr)_330px_auto]">
          <CatalogSelectField
            id={`${label}-${index}-name`}
            label="Perícia"
            value={entry.name}
            options={options}
            onChange={readOnly ? undefined : (value) => update(index, "name", value)}
            readOnly={readOnly}
          />
          <DieSelector label="Grau manual" value={entry.die} disabled={readOnly} onChange={(value) => update(index, "die", value)} />
          {!readOnly ? <button type="button" onClick={() => onChange?.(shownEntries.filter((_, entryIndex) => entryIndex !== index))} className="min-h-11 self-end rounded px-2 text-left text-xs text-red-300 hover:text-red-200">Remover</button> : null}
        </div>
      ))}
    </div>
  );
}
