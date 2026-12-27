import { CatalogSelectField, type CatalogOption } from "@/components/ficha/catalog-select-field";

export function CatalogEntryList({
  id,
  label,
  values,
  options,
  onChange,
  readOnly = false,
}: {
  id: string;
  label: string;
  values: string[];
  options: readonly CatalogOption[];
  onChange?: (values: string[]) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold">{label}</h4>
      {values.length === 0 ? <p className="text-xs text-[var(--muted)]">Nenhum registro.</p> : null}
      {values.map((value, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
          <CatalogSelectField
            id={`${id}-${index}`}
            label={`${label} ${index + 1}`}
            value={value}
            options={options}
            onChange={readOnly || !onChange ? undefined : (next) => onChange(values.map((item, itemIndex) => itemIndex === index ? next : item))}
            readOnly={readOnly}
          />
          {!readOnly && onChange ? <button type="button" onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))} className="self-end text-left text-xs text-red-300 hover:text-red-200">Remover</button> : null}
        </div>
      ))}
      {!readOnly && onChange ? <button type="button" onClick={() => onChange([...values, ""])} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)]">Adicionar</button> : null}
    </div>
  );
}
