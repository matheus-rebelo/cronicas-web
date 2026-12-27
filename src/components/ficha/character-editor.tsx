"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  archiveMasterCharacter,
  deleteMasterCharacter,
  duplicateMasterCharacter,
  restoreMasterCharacter,
  saveMasterCharacter,
} from "@/app/mestre/personagens/actions";
import { savePlayerCharacter } from "@/app/jogador/personagens/actions";
import { FormField } from "@/components/ficha/form-field";
import { SectionCard } from "@/components/ui/section-card";
import type { CharacterEditorValue, CharacterProfileOption } from "@/types/characters";

type CharacterEditorProps = {
  initial: CharacterEditorValue;
  mode: "mestre" | "jogador";
  playerOptions?: CharacterProfileOption[];
};

export function CharacterEditor({ initial, mode, playerOptions = [] }: CharacterEditorProps) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initial));
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const isMaster = mode === "mestre";
  const dirty = useMemo(() => JSON.stringify(form) !== savedSnapshot, [form, savedSnapshot]);

  useEffect(() => {
    if (!dirty) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [dirty]);

  function setTop<K extends "name" | "age" | "characterType" | "status" | "playerId">(key: K, value: CharacterEditorValue[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFeedback(null);
  }

  function setMechanics(key: string, value: string) {
    setForm((current) => {
      if (["fisico", "agilidade", "mente", "alma"].includes(key)) {
        return { ...current, mechanics: { ...current.mechanics, attributes: { ...current.mechanics.attributes, [key]: value } } };
      }
      if (key === "naturalDefense" || key === "displacement") {
        return { ...current, mechanics: { ...current.mechanics, derived: { ...current.mechanics.derived, [key]: value } } };
      }
      return { ...current, mechanics: { ...current.mechanics, [key]: value } };
    });
    setFeedback(null);
  }

  function setPlayerData(key: string, value: string) {
    setForm((current) => {
      if (["pv", "pe", "pm", "moral", "copper", "silver", "gold", "modifiers"].includes(key)) {
        return { ...current, playerData: { ...current.playerData, resources: { ...current.playerData.resources, [key]: value } } };
      }
      return { ...current, playerData: { ...current.playerData, [key]: value } };
    });
    setFeedback(null);
  }

  function updateItem(index: number, key: string, value: string | boolean) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item),
    }));
    setFeedback(null);
  }

  function updateCondition(index: number, key: string, value: string) {
    setForm((current) => ({
      ...current,
      conditions: current.conditions.map((condition, conditionIndex) => conditionIndex === index ? { ...condition, [key]: value } : condition),
    }));
    setFeedback(null);
  }

  async function save() {
    setPending(true);
    setFeedback(null);
    try {
      const result = isMaster
        ? await saveMasterCharacter(form)
        : await savePlayerCharacter({ id: form.id, data: { playerData: form.playerData, items: form.items, conditions: form.conditions } });
      if (!result.ok) {
        setFeedback(result.error);
        return;
      }

      const saved = { ...form, id: result.id };
      setForm(saved);
      setSavedSnapshot(JSON.stringify(saved));
      setFeedback("Alterações salvas.");
      if (isMaster && !form.id) {
        router.replace(`/mestre/personagens/${result.id}`);
      }
      router.refresh();
    } catch {
      setFeedback("Não foi possível salvar. Verifique a conexão e tente novamente.");
    } finally {
      setPending(false);
    }
  }

  async function duplicate() {
    if (!form.id || !window.confirm("Criar uma ficha independente sem vínculo com jogador?")) return;
    setPending(true);
    setFeedback(null);
    try {
      const result = await duplicateMasterCharacter(form.id);
      if (!result.ok) {
        setFeedback(result.error);
        return;
      }
      router.push(`/mestre/personagens/${result.id}`);
      router.refresh();
    } catch {
      setFeedback("Não foi possível duplicar a ficha.");
    } finally {
      setPending(false);
    }
  }

  async function changeStatus(status: "arquivado" | "ativo") {
    if (!form.id) return;
    setPending(true);
    setFeedback(null);
    try {
      const result = status === "arquivado"
        ? await archiveMasterCharacter(form.id)
        : await restoreMasterCharacter(form.id);
      setFeedback(result.ok ? (status === "arquivado" ? "Ficha arquivada." : "Ficha restaurada.") : result.error);
      if (result.ok) {
        setForm((current) => ({ ...current, status }));
        setSavedSnapshot(JSON.stringify({ ...form, status }));
        router.refresh();
      }
    } catch {
      setFeedback("Não foi possível atualizar o estado da ficha.");
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!form.id || !window.confirm(`Excluir definitivamente “${form.name || "ficha sem nome"}” e seus dados relacionados?`)) return;
    setPending(true);
    setFeedback(null);
    try {
      const result = await deleteMasterCharacter({ id: form.id, confirmation: "EXCLUIR" });
      if (!result.ok) {
        setFeedback(result.error);
        return;
      }
      router.replace("/mestre/personagens");
      router.refresh();
    } catch {
      setFeedback("Não foi possível excluir a ficha.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={(event) => { event.preventDefault(); void save(); }} className="space-y-5">
      {isMaster ? (
        <SectionCard title="Identificação">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="character-name" label="Nome" value={form.name} onChange={(value) => setTop("name", value)} />
            <FormField id="character-age" label="Idade" value={form.age} onChange={(value) => setTop("age", value)} />
            <label className="block text-sm">Tipo
              <select value={form.characterType} onChange={(event) => setTop("characterType", event.target.value as CharacterEditorValue["characterType"])} className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
                <option value="pj">Personagem jogador (PJ)</option>
                <option value="npc">Personagem não jogador (NPC)</option>
              </select>
            </label>
            <label className="block text-sm">Estado administrativo
              <select value={form.status} onChange={(event) => setTop("status", event.target.value as CharacterEditorValue["status"])} className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
                <option value="rascunho">Rascunho</option>
                <option value="ativo">Ativo</option>
                <option value="arquivado">Arquivado</option>
              </select>
            </label>
            <label className="block text-sm sm:col-span-2">Conta de jogador vinculada
              <select value={form.playerId} disabled={form.characterType === "npc"} onChange={(event) => setTop("playerId", event.target.value)} className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm disabled:opacity-50">
                <option value="">Sem vínculo</option>
                {playerOptions.map((player) => <option key={player.id} value={player.id}>{player.id}</option>)}
              </select>
              <span className="mt-1 block text-xs text-[var(--muted)]">A identificação por UUID é temporária; gerenciamento de convites e nomes de exibição não fazem parte deste incremento.</span>
            </label>
          </div>
        </SectionCard>
      ) : (
        <SectionCard title="Identificação">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="character-name" label="Nome" value={form.name} readOnly />
            <FormField id="character-age" label="Idade" value={form.age} readOnly />
            <FormField id="character-type" label="Tipo" value={form.characterType === "pj" ? "PJ" : "NPC"} readOnly />
            <FormField id="character-status" label="Estado" value={form.status} readOnly />
          </div>
        </SectionCard>
      )}

      <SectionCard title="Atributos e características">
        <p className="mb-4 text-xs text-[var(--muted)]">Valores manuais. Nenhum cálculo, concessão ou compatibilidade é aplicado.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {([
            ["fisico", "Físico"], ["agilidade", "Agilidade"], ["mente", "Mente"], ["alma", "Alma"],
          ] as const).map(([key, label]) => (
            <FormField key={key} id={`attribute-${key}`} label={label} value={form.mechanics.attributes[key]} readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics(key, value) : undefined} />
          ))}
          <FormField id="skills" label="Perícias (uma por linha, valores livres)" value={form.mechanics.skills} multiline readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("skills", value) : undefined} />
          <FormField id="specializations" label="Especializações" value={form.mechanics.specializations} multiline readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("specializations", value) : undefined} />
          <FormField id="ethnicity" label="Etnia / ramificação" value={form.mechanics.ethnicity} readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("ethnicity", value) : undefined} />
          <FormField id="origin" label="Origem" value={form.mechanics.origin} readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("origin", value) : undefined} />
          <FormField id="profile" label="Perfil" value={form.mechanics.profile} readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("profile", value) : undefined} />
          <FormField id="training-tracks" label="Trilhas de treinamento" value={form.mechanics.trainingTracks} multiline readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("trainingTracks", value) : undefined} />
          <FormField id="talents" label="Talentos (uma linha por registro)" value={form.mechanics.talents} multiline readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("talents", value) : undefined} />
          <FormField id="abilities" label="Habilidades (uma linha por registro)" value={form.mechanics.abilities} multiline readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("abilities", value) : undefined} />
          <FormField id="level" label="Nível" value={form.mechanics.level} readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("level", value) : undefined} />
          <FormField id="natural-defense" label="Defesa Natural (manual)" value={form.mechanics.derived.naturalDefense} readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("naturalDefense", value) : undefined} />
          <FormField id="displacement" label="Deslocamento (manual)" value={form.mechanics.derived.displacement} readOnly={!isMaster} onChange={isMaster ? (value) => setMechanics("displacement", value) : undefined} />
        </div>
      </SectionCard>

      <SectionCard title="Informações narrativas">
        <div className="grid gap-4 sm:grid-cols-2">
          {([
            ["appearance", "Aparência"], ["history", "Histórico"], ["personality", "Personalidade"],
            ["motivations", "Motivações"], ["objectives", "Objetivos"], ["beliefs", "Crenças"],
            ["principles", "Princípios éticos"], ["realmOrigin", "Reino / procedência"],
            ["personalNotes", "Anotações pessoais"],
          ] as const).map(([key, label]) => (
            <FormField key={key} id={`narrative-${key}`} label={label} value={form.playerData[key]} multiline onChange={(value) => setPlayerData(key, value)} />
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Recursos, moedas e modificadores">
        <p className="mb-4 text-xs text-[var(--muted)]">Valores digitados manualmente. Não há conversão, limite ou efeito automático.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {([
            ["pv", "PV atual"], ["pvMax", "PV máximo (manual)"],
            ["pe", "PE atual"], ["peMax", "PE máximo (manual)"],
            ["pm", "PM atual"], ["pmMax", "PM máximo (manual)"], ["moral", "Moral"],
            ["copper", "Moedas de cobre"], ["silver", "Moedas de prata"], ["gold", "Moedas de ouro"],
          ] as const).map(([key, label]) => (
            <FormField key={key} id={`resource-${key}`} label={label} value={form.playerData.resources[key]} inputMode="decimal" onChange={(value) => setPlayerData(key, value)} />
          ))}
          <div className="sm:col-span-2 lg:col-span-4">
            <FormField id="resource-modifiers" label="Modificadores / observações" value={form.playerData.resources.modifiers} multiline onChange={(value) => setPlayerData("modifiers", value)} />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Equipamentos e inventário">
        <div className="space-y-4">
          {form.items.map((item, index) => (
            <div key={index} className="grid gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-2 lg:grid-cols-3">
              <FormField id={`item-name-${index}`} label="Item / equipamento" value={item.itemName} onChange={(value) => updateItem(index, "itemName", value)} />
              <FormField id={`item-details-${index}`} label="Detalhes" value={item.details} onChange={(value) => updateItem(index, "details", value)} />
              <FormField id={`item-quantity-${index}`} label="Quantidade" value={item.quantity} inputMode="decimal" onChange={(value) => updateItem(index, "quantity", value)} />
              <FormField id={`item-durability-current-${index}`} label="Durabilidade atual (manual)" value={item.durabilityCurrent} inputMode="decimal" onChange={(value) => updateItem(index, "durabilityCurrent", value)} />
              <FormField id={`item-durability-max-${index}`} label="Durabilidade máxima (manual)" value={item.durabilityMax} inputMode="decimal" onChange={(value) => updateItem(index, "durabilityMax", value)} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={item.isEquipped} onChange={(event) => updateItem(index, "isEquipped", event.target.checked)} />
                Equipamento ativo
              </label>
              <button type="button" onClick={() => setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }))} className="text-left text-sm text-red-300 hover:text-red-200">Remover item</button>
            </div>
          ))}
          <button type="button" onClick={() => setForm((current) => ({ ...current, items: [...current.items, { itemName: "", details: "", quantity: "", isEquipped: false, durabilityCurrent: "", durabilityMax: "" }] }))} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)]">Adicionar item</button>
        </div>
      </SectionCard>

      <SectionCard title="Condições">
        <div className="space-y-4">
          {form.conditions.map((condition, index) => (
            <div key={index} className="grid gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-3">
              <FormField id={`condition-name-${index}`} label="Condição" value={condition.conditionName} onChange={(value) => updateCondition(index, "conditionName", value)} />
              <FormField id={`condition-intensity-${index}`} label="Intensidade (manual)" value={condition.intensity} onChange={(value) => updateCondition(index, "intensity", value)} />
              <FormField id={`condition-details-${index}`} label="Detalhes" value={condition.details} onChange={(value) => updateCondition(index, "details", value)} />
              <button type="button" onClick={() => setForm((current) => ({ ...current, conditions: current.conditions.filter((_, conditionIndex) => conditionIndex !== index) }))} className="text-left text-sm text-red-300 hover:text-red-200">Remover condição</button>
            </div>
          ))}
          <button type="button" onClick={() => setForm((current) => ({ ...current, conditions: [...current.conditions, { conditionName: "", intensity: "", details: "" }] }))} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)]">Adicionar condição</button>
        </div>
      </SectionCard>

      {isMaster ? (
        <SectionCard title="Anotações privadas do mestre">
          <FormField id="gm-notes" label="Uma anotação por linha" value={form.gmNotes.join("\n")} multiline onChange={(value) => setForm((current) => ({ ...current, gmNotes: value.split("\n") }))} />
          <p className="mt-2 text-xs text-[var(--muted)]">As anotações são armazenadas em tabela separada com RLS exclusivo do mestre.</p>
        </SectionCard>
      ) : null}

      <div className="sticky bottom-0 z-10 -mx-5 flex flex-wrap items-center gap-3 border-t border-[var(--border)] bg-[var(--background)]/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <button type="submit" disabled={pending} className="rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[#17150f] hover:bg-amber-300 disabled:opacity-60">
          {pending ? "Salvando…" : "Salvar alterações"}
        </button>
        <span className={`text-xs ${dirty ? "text-amber-200" : "text-[var(--muted)]"}`} aria-live="polite">
          {dirty ? "Há alterações não salvas." : feedback ?? "Sem alterações pendentes."}
        </span>
        {feedback && dirty ? <span role="status" className="text-xs text-red-300">{feedback}</span> : null}
        {isMaster && form.id ? (
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" disabled={pending} onClick={() => void duplicate()} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Duplicar sem vínculo</button>
            {form.status === "arquivado" ? (
              <button type="button" disabled={pending} onClick={() => void changeStatus("ativo")} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Restaurar</button>
            ) : (
              <button type="button" disabled={pending} onClick={() => void changeStatus("arquivado")} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Arquivar</button>
            )}
            <button type="button" disabled={pending} onClick={() => void remove()} className="rounded-md border border-red-900 px-3 py-2 text-xs text-red-300 hover:bg-red-950/40 disabled:opacity-50">Excluir</button>
          </div>
        ) : null}
      </div>
    </form>
  );
}
