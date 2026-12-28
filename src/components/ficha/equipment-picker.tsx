"use client";

import { useMemo, useState } from "react";
import { INVENTORY_CATALOG, INVENTORY_SECTION_LABELS, type InventoryCatalogItem, type InventorySectionKey } from "@/lib/characters/inventory-catalog";

export function EquipmentPicker({
  section,
  defaultCategory,
  title,
  onSelect,
  onAddCustom,
  onClose,
}: {
  section: InventorySectionKey | "all";
  defaultCategory?: string;
  title: string;
  onSelect: (item: InventoryCatalogItem) => void;
  onAddCustom: () => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(defaultCategory ?? "all");
  const available = INVENTORY_CATALOG.filter((item) => section === "all" || item.section === section);
  const categories = useMemo(() => [...new Set(available.map((item) => item.category))].sort((a, b) => a.localeCompare(b, "pt-BR")), [available]);
  const filtered = available.filter((item) => item.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) && (category === "all" || item.category === category));

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="equipment-picker-title"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-[var(--border)] p-4 sm:p-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--accent)]">{section === "all" ? "Catálogo completo" : INVENTORY_SECTION_LABELS[section]}</p>
            <h2 id="equipment-picker-title" className="mt-1 text-xl">{title}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm">Fechar</button>
        </header>
        <div className="grid gap-3 border-b border-[var(--border)] p-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-5">
          <label className="block text-sm">Pesquisar pelo nome
            <input autoFocus type="search" value={search} onChange={(event) => setSearch(event.target.value)} className="mt-1 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 outline-none focus:border-[var(--accent)]" />
          </label>
          <label className="block text-sm">Filtrar por categoria
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
              <option value="all">Todas</option>
              {categories.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4 sm:p-5">
          {filtered.length === 0 ? <p className="py-6 text-center text-sm text-[var(--muted)]">Nenhum registro encontrado.</p> : null}
          {filtered.map((item) => <article key={item.id} className="rounded-lg border border-[var(--border)] p-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-xs text-[var(--muted)]">{item.category} · {item.price}</p>
                <p className="mt-1 text-sm">{item.summary}</p>
              </div>
              <button type="button" onClick={() => onSelect(item)} className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-[#17150f]">Selecionar</button>
            </div>
            <details className="mt-2 text-xs text-[var(--muted)]"><summary className="cursor-pointer">Consultar características</summary><p className="mt-1 whitespace-pre-line leading-5">{item.reference}</p></details>
          </article>)}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] p-4 sm:px-5">
          <p className="text-xs text-[var(--muted)]">Selecionar um registro não aplica valores ou efeitos automaticamente.</p>
          <button type="button" onClick={onAddCustom} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)]">Adicionar item personalizado</button>
        </footer>
      </div>
    </div>
  );
}
