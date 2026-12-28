import { FormField } from "@/components/ficha/form-field";
import type { CharacterItemInput } from "@/types/characters";
import {
  INVENTORY_SECTION_LABELS,
  matchInventoryCatalogItem,
  type InventorySectionKey,
} from "@/lib/characters/inventory-catalog";

export function InventoryItemCard({
  item,
  index,
  onUpdate,
  onRemove,
  onEditCatalog,
}: {
  item: CharacterItemInput;
  index: number;
  onUpdate: (index: number, key: keyof CharacterItemInput, value: string | boolean) => void;
  onRemove: (index: number) => void;
  onEditCatalog: (index: number) => void;
}) {
  const match = matchInventoryCatalogItem(item.itemName);
  const official = match.status === "matched" ? match.item : undefined;
  const name = official?.name || item.itemName || "Item personalizado";
  const category = official?.category || item.category || (match.status === "ambiguous" ? "Categoria não identificada" : "Categoria manual não definida");
  const categoryClass = official?.category === "Escudos"
    ? "border-sky-300/30 bg-sky-300/10 text-sky-100"
    : official?.category === "Armaduras"
      ? "border-amber-300/30 bg-amber-300/10 text-amber-100"
      : "border-[var(--border)] text-[var(--muted)]";
  const compactDetails = official?.summary || item.details || (match.status === "ambiguous" ? "Nome coincide com mais de um registro oficial." : "Detalhes personalizados");
  const sectionOptions: Array<{ value: InventorySectionKey; label: string }> = [
    { value: "weapons", label: INVENTORY_SECTION_LABELS.weapons },
    { value: "defense", label: INVENTORY_SECTION_LABELS.defense },
    { value: "inventory", label: INVENTORY_SECTION_LABELS.inventory },
  ];

  return (
    <article className="rounded-lg border border-[var(--border)] bg-black/10 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">{name}</h3>
          <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${categoryClass}`}>{category}</span>
          <p className="mt-1 text-sm">{compactDetails}</p>
          {match.status === "ambiguous" && !item.category && !item.section ? <p className="mt-1 text-xs text-amber-200">Registro legado ambíguo: não foi classificado pelo nome. Escolha uma entrada do catálogo ou defina a categoria manualmente.</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
          <span className="tabular-nums">Qtd. {item.quantity || "—"}</span>
          <span className="tabular-nums">Durabilidade {item.durabilityCurrent || "—"}/{item.durabilityMax || "—"}</span>
          <label className="inline-flex min-h-11 items-center gap-2"><input className="h-4 w-4" type="checkbox" checked={item.isEquipped} onChange={(event) => onUpdate(index, "isEquipped", event.target.checked)} /> Equipado</label>
          <button type="button" onClick={() => onRemove(index)} className="min-h-11 px-2 text-red-300 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Remover</button>
        </div>
      </div>
      <details className="mt-2 border-t border-[var(--border)] pt-2">
        <summary className="cursor-pointer text-xs text-[var(--muted)]">Editar e consultar informações</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {official ? (
            <div className="space-y-2">
              <FormField id={`inventory-name-${index}`} label="Registro do catálogo" value={official.name} readOnly />
              <button type="button" onClick={() => onEditCatalog(index)} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Alterar pelo catálogo</button>
            </div>
          ) : (
            <>
              <FormField id={`inventory-name-${index}`} label="Nome (manual)" value={item.itemName} onChange={(value) => onUpdate(index, "itemName", value)} />
              <FormField id={`inventory-category-${index}`} label="Categoria (manual)" value={item.category} onChange={(value) => onUpdate(index, "category", value)} />
              <label className="block text-sm">Seção
                <select value={item.section || "inventory"} onChange={(event) => onUpdate(index, "section", event.target.value)} className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
                  {sectionOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
            </>
          )}
          <FormField id={`inventory-details-${index}`} label="Detalhes pessoais" value={item.details} multiline onChange={(value) => onUpdate(index, "details", value)} />
          <FormField id={`inventory-quantity-${index}`} label="Quantidade" value={item.quantity} inputMode="decimal" onChange={(value) => onUpdate(index, "quantity", value)} />
          <FormField id={`inventory-durability-current-${index}`} label="Durabilidade atual" value={item.durabilityCurrent} inputMode="decimal" onChange={(value) => onUpdate(index, "durabilityCurrent", value)} />
          <FormField id={`inventory-durability-max-${index}`} label="Durabilidade máxima" value={item.durabilityMax} inputMode="decimal" onChange={(value) => onUpdate(index, "durabilityMax", value)} />
        </div>
        {official ? <details className="mt-3 text-xs text-[var(--muted)]"><summary className="cursor-pointer">Consultar referência completa · {official.price}</summary><p className="mt-1 whitespace-pre-line leading-5">{official.reference}</p></details> : null}
      </details>
    </article>
  );
}
