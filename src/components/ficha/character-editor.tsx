"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ADDITIONAL_LANGUAGES_BY_MIND, ARMOR_CATALOG, ARMOR_CATALOG_RULES, ATTRIBUTE_CATALOG, CONDITION_CATALOG, CONDITION_GENERAL_RULES, DAMAGE_TYPE_CATALOG, DEFENSE_AND_MOVEMENT_BY_AGILITY, DIALECT_CATALOG, DIE_CATALOG, EQUIPMENT_CATALOG, ETHNIC_GROUP_CATALOG, ETHNICITY_CATALOG, ETHNIC_TALENT_CATALOG, findCatalogEntryByIdOrName, LANGUAGE_CATALOG, learningSkillCatalog, LEARNING_DICE_BY_MIND, ORIGIN_CATALOG, PROFILE_CATALOG, REALM_CATALOG, SERVICE_CATALOG, SHIELD_CATALOG, SHIELD_CATALOG_RULES, SKILL_CATALOG, TALENT_CATALOG, TRAINING_ABILITY_CATALOG, TRAINING_CATALOG, WEAPON_CATALOG, WEAPON_PROPERTY_CATALOG } from "@/data/rpg-catalogs";
import {
  archiveMasterCharacter,
  deleteMasterCharacter,
  duplicateMasterCharacter,
  restoreMasterCharacter,
  saveMasterCharacter,
} from "@/app/mestre/personagens/actions";
import { savePlayerCharacter } from "@/app/jogador/personagens/actions";
import { CatalogEntryList } from "@/components/ficha/catalog-entry-list";
import { CatalogSelectField, type CatalogOption } from "@/components/ficha/catalog-select-field";
import { CreationGuide } from "@/components/ficha/creation-guide";
import { CharacterPortrait } from "@/components/ficha/character-portrait";
import { AttributeDicePool, DiceReferencePool, DieSelector } from "@/components/ficha/die-selector";
import { FormField } from "@/components/ficha/form-field";
import { InfoHint } from "@/components/ui/info-hint";
import { SkillEntryEditor } from "@/components/ficha/skill-entry-editor";
import { SectionCard } from "@/components/ui/section-card";
import { TrainingAbilityEditor } from "@/components/ficha/training-ability-editor";
import type { CharacterEditorValue, CharacterProfileOption, ManualSkillEntry } from "@/types/characters";

const attributeLabels = Object.fromEntries(ATTRIBUTE_CATALOG.map((attribute) => [attribute.id, attribute.label]));
const profileOptions: CatalogOption[] = PROFILE_CATALOG.map((profile) => ({ value: profile.id, label: profile.name, aliases: [profile.name], description: profile.description }));
const profileAbilityOptions: CatalogOption[] = PROFILE_CATALOG.map((profile) => ({ value: profile.abilityId, label: profile.ability, aliases: [profile.ability], description: profile.abilityDescription }));
const ethnicityOptions: CatalogOption[] = ETHNICITY_CATALOG.map((entry) => {
  const parent = entry.groupId ? ETHNIC_GROUP_CATALOG.find((candidate) => candidate.id === entry.groupId) : undefined;
  return { value: entry.id, label: parent ? `${parent.name} · ${entry.name}` : entry.name, aliases: [entry.name], description: entry.description, group: parent?.name };
});
const ethnicTalentOptions: CatalogOption[] = ETHNIC_TALENT_CATALOG.map((entry) => ({ value: entry.id, label: entry.name, aliases: [entry.name], description: entry.description }));
const originOptions: CatalogOption[] = ORIGIN_CATALOG.map((entry) => ({ value: entry.id, label: entry.name, aliases: [entry.name], description: entry.description }));
const realmOptions: CatalogOption[] = REALM_CATALOG.map((entry) => ({ value: entry.id, label: entry.name, aliases: [entry.name], description: entry.description }));
const dialectOptions: CatalogOption[] = DIALECT_CATALOG.map((dialect) => ({
  value: dialect.id,
  label: `${LANGUAGE_CATALOG.find((language) => language.id === dialect.languageId)?.name ?? ""} · ${dialect.name}`,
  aliases: [dialect.name],
  group: LANGUAGE_CATALOG.find((language) => language.id === dialect.languageId)?.name,
}));
const additionalLanguageOptions: CatalogOption[] = [
  { value: "imperial", label: "Imperial", aliases: ["Imperial"], group: "Língua" },
  ...dialectOptions,
];
const skillOptions: CatalogOption[] = SKILL_CATALOG.map((entry) => ({
  value: entry.id,
  label: entry.name,
  aliases: [entry.name],
  group: `${attributeLabels[entry.attribute]} · ${entry.category === "marcial" ? "Marcial" : "Geral"}`,
  description: `${entry.description}${entry.specialty ? " Registre a área de atuação no próprio nome, por exemplo: Ofício (Ferraria)." : ""}`,
}));
const talentOptions: CatalogOption[] = TALENT_CATALOG.map((entry) => ({ value: entry.name, label: entry.name, description: entry.description }));
const ethnicSkillOption = (id: string): CatalogOption | undefined => skillOptions.find((option) => option.value === id);
const trackOptions: CatalogOption[] = TRAINING_CATALOG.map((entry) => ({
  value: entry.id,
  label: entry.track,
  aliases: [entry.track],
  description: entry.description,
}));
const trainingAbilityOptions: CatalogOption[] = TRAINING_ABILITY_CATALOG.map((ability) => {
  const track = TRAINING_CATALOG.find((entry) => entry.id === ability.trackId);
  return {
    value: ability.id,
    label: ability.name,
    aliases: [ability.name],
    group: track?.track,
    trackId: ability.trackId,
    level: ability.level,
    cost: ability.cost,
    type: ability.type,
    description: [
      ability.description,
      ability.effects?.length ? `Efeitos documentados: ${ability.effects.join("; ")}` : "",
      ability.requirements?.length ? `Requisitos documentados: ${ability.requirements.join("; ")}` : "",
      ability.conditions?.length ? `Condições documentadas: ${ability.conditions.join("; ")}` : "",
    ].filter(Boolean).join("\n\n"),
  };
});
const weaponNameCounts = new Map<string, number>();
for (const weapon of WEAPON_CATALOG) weaponNameCounts.set(weapon.name, (weaponNameCounts.get(weapon.name) ?? 0) + 1);
const equipmentOptions: CatalogOption[] = [
  ...EQUIPMENT_CATALOG.map((entry) => ({
    value: entry.id,
    label: entry.name,
    aliases: [entry.name],
    group: entry.category,
    description: [entry.category, entry.price ? `Preço de referência: ${entry.price}` : "", entry.description ?? ""].filter(Boolean).join("\n\n"),
  })),
  ...WEAPON_CATALOG.map((entry) => ({
    value: entry.id,
    label: weaponNameCounts.get(entry.name)! > 1 ? `${entry.name} · ${entry.category}` : entry.name,
    aliases: weaponNameCounts.get(entry.name)! > 1 ? [] : [entry.name],
    group: entry.category,
    description: [
      `Preço de referência: ${entry.price}`,
      `Dano: ${entry.damage}`,
      `Tipo de dano: ${entry.damageType}${DAMAGE_TYPE_CATALOG.find((type) => type.name === entry.damageType) ? ` — ${DAMAGE_TYPE_CATALOG.find((type) => type.name === entry.damageType)?.description}` : ""}`,
      entry.range ? `Alcance efetivo: ${entry.range}` : "",
      entry.properties.length ? `Propriedades:\n${entry.properties.map((property) => {
        const definition = WEAPON_PROPERTY_CATALOG.find((known) => property === known.name || property.startsWith(`${known.name} (`));
        return definition ? `${definition.name}: ${definition.description}` : property;
      }).join("\n\n")}` : "Propriedades: —",
    ].filter(Boolean).join("\n\n"),
  })),
  ...ARMOR_CATALOG.map((entry) => ({
    value: entry.id,
    label: entry.name,
    aliases: [entry.name],
    group: "Armaduras",
    description: `Preço de referência: ${entry.price}\n\nDurabilidade: ${entry.durability}\n\nAbsorção: ${entry.absorption}\n\nLimite de Absorção: ${entry.absorptionLimit}`,
  })),
  ...SHIELD_CATALOG.map((entry) => ({
    value: entry.id,
    label: entry.name,
    aliases: [entry.name],
    group: "Escudos",
    description: `Preço de referência: ${entry.price}\n\nDurabilidade: ${entry.durability}\n\nBônus de Bloqueio: ${entry.blockBonus}\n\nFísico mínimo: ${entry.minimumPhysique}`,
  })),
];
const conditionOptions: CatalogOption[] = CONDITION_CATALOG.map((condition) => ({
  value: condition.id,
  label: condition.name,
  aliases: [condition.name],
  group: condition.category,
  description: [
    condition.description,
    condition.effects.length ? `Efeitos documentados:\n${condition.effects.map((effect) => `• ${effect}`).join("\n")}` : "",
    condition.intensityLevels?.length ? `Intensidades documentadas:\n${condition.intensityLevels.map((level) => `• ${level.level} — ${level.name}: ${level.effect}`).join("\n")}` : "",
    condition.duration ? `Duração: ${condition.duration}` : "",
    condition.removal ? `Remoção: ${condition.removal}` : "",
    condition.rules?.length ? `Observações:\n${condition.rules.map((rule) => `• ${rule}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n"),
}));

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
  const [guideOpen, setGuideOpen] = useState(false);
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

  function setAttribute(key: keyof CharacterEditorValue["mechanics"]["attributes"], value: string) {
    setForm((current) => ({ ...current, mechanics: { ...current.mechanics, attributes: { ...current.mechanics.attributes, [key]: value } } }));
    setFeedback(null);
  }

  function setDerived(key: keyof CharacterEditorValue["mechanics"]["derived"], value: string) {
    setForm((current) => ({ ...current, mechanics: { ...current.mechanics, derived: { ...current.mechanics.derived, [key]: value } } }));
    setFeedback(null);
  }

  function setMechanicsText(key: "legacySkills" | "legacySpecializations" | "ethnicity" | "ethnicTalent" | "ethnicChoices" | "origin" | "profile" | "profileAbility" | "legacyTrainingTracks" | "legacyTalents" | "legacyAbilities" | "level", value: string) {
    setForm((current) => ({ ...current, mechanics: { ...current.mechanics, [key]: value } }));
    setFeedback(null);
  }

  function setSkillEntries(key: "originSkills" | "learningSkills" | "additionalSkills", value: ManualSkillEntry[]) {
    setForm((current) => ({ ...current, mechanics: { ...current.mechanics, [key]: value } }));
    setFeedback(null);
  }

  function setMechanicsStrings(key: "originSkillOptions" | "trainingTrackSelections" | "talentSelections", value: string[]) {
    setForm((current) => ({ ...current, mechanics: { ...current.mechanics, [key]: value } }));
    setFeedback(null);
  }

  function setTrainingAbilities(value: CharacterEditorValue["mechanics"]["trainingAbilities"]) {
    setForm((current) => ({ ...current, mechanics: { ...current.mechanics, trainingAbilities: value } }));
    setFeedback(null);
  }

  function setLanguageKnowledge<K extends keyof CharacterEditorValue["mechanics"]["languages"]>(
    key: K,
    value: CharacterEditorValue["mechanics"]["languages"][K],
  ) {
    setForm((current) => ({
      ...current,
      mechanics: { ...current.mechanics, languages: { ...current.mechanics.languages, [key]: value } },
    }));
    setFeedback(null);
  }

  function setPlayerData(
    key: Exclude<keyof CharacterEditorValue["playerData"], "resources"> | keyof CharacterEditorValue["playerData"]["resources"],
    value: string,
  ) {
    setForm((current) => {
      if (["pv", "pvMax", "pe", "peMax", "pm", "pmMax", "moral", "copper", "silver", "gold", "modifiers"].includes(key)) {
        const resourceKey = key as keyof CharacterEditorValue["playerData"]["resources"];
        return { ...current, playerData: { ...current.playerData, resources: { ...current.playerData.resources, [resourceKey]: value } } };
      }
      return { ...current, playerData: { ...current.playerData, [key as Exclude<keyof CharacterEditorValue["playerData"], "resources">]: value } };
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

  const selectedOrigin = findCatalogEntryByIdOrName(ORIGIN_CATALOG, form.mechanics.origin);
  const originSkillSelectOptions: CatalogOption[] = selectedOrigin?.skillOptions.flatMap((option) => {
    if (option.type === "skill") {
      const entry = ethnicSkillOption(option.skillId);
      return entry ? [entry] : [];
    }
    if (option.type === "category") return skillOptions.filter((entry) => SKILL_CATALOG.some((skill) => skill.id === entry.value && skill.category === option.category));
    return [{ value: option.name, label: option.name, aliases: [option.name], group: "Referência de origem; não consta na lista geral de perícias." }];
  }) ?? form.mechanics.originSkillOptions.filter((option) => option.trim().length > 0).map((name) => {
    const known = SKILL_CATALOG.find((entry) => entry.id === name || entry.name === name);
    return known ? skillOptions.find((option) => option.value === known.id)! : { value: name, label: name };
  });
  const canonicalSkillId = (name: string) => SKILL_CATALOG.find((entry) => entry.id === name || entry.name.toLocaleLowerCase() === name.toLocaleLowerCase())?.id ?? name.trim().toLocaleLowerCase();
  const selectedOriginSkillNames = new Set(form.mechanics.originSkills.map((entry) => canonicalSkillId(entry.name)).filter(Boolean));
  const learningSkillIds = new Set(learningSkillCatalog([...selectedOriginSkillNames]).map((entry) => entry.id));
  const learningSkillSelectOptions = skillOptions.filter((option) => learningSkillIds.has(option.value));
  const duplicateLearningSkills = form.mechanics.learningSkills
    .map((entry) => entry.name.trim())
    .filter((name) => name && selectedOriginSkillNames.has(canonicalSkillId(name)));
  const selectedProfile = findCatalogEntryByIdOrName(PROFILE_CATALOG, form.mechanics.profile);
  const selectedEthnicity = findCatalogEntryByIdOrName(ETHNICITY_CATALOG, form.mechanics.ethnicity);
  const selectedEthnicGroup = findCatalogEntryByIdOrName(ETHNIC_GROUP_CATALOG, form.mechanics.ethnicity);
  const ethnicityFieldValue = selectedEthnicGroup && !selectedEthnicity ? selectedEthnicGroup.name : form.mechanics.ethnicity;
  const referencedEthnicTalent = selectedEthnicity?.talentId
    ? ETHNIC_TALENT_CATALOG.find((talent) => talent.id === selectedEthnicity.talentId)
    : undefined;
  const learningDiceReference = LEARNING_DICE_BY_MIND[form.mechanics.attributes.mente];
  const visibleOriginSkillOptions = Array.from(
    { length: Math.max(4, form.mechanics.originSkillOptions.length) },
    (_, index) => form.mechanics.originSkillOptions[index] ?? "",
  );

  return (
    <div className={guideOpen ? "grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.8fr)]" : "block"}>
    <form onSubmit={(event) => { event.preventDefault(); void save(); }} className="space-y-5">
      <div className="flex justify-end">
        <button type="button" aria-expanded={guideOpen} onClick={() => setGuideOpen((open) => !open)} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--accent)] hover:border-[var(--accent)]">
          {guideOpen ? "Ocultar guia de criação" : "Guia de Criação"}
        </button>
      </div>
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

      <CharacterPortrait characterId={form.id} path={form.portraitPath} signedUrl={form.portraitUrl} />

      <SectionCard title="Atributos" description="Distribuição inicial orientativa; ajustes manuais do mestre continuam permitidos.">
        <p className="mb-3 text-xs text-[var(--muted)]">A classificação acompanha o dado selecionado.<InfoHint text="A criação padrão usa d4, d6, d8 e d10 uma vez cada. A interface sinaliza a distribuição, mas não impede exceções editadas pelo mestre." /></p>
        <AttributeDicePool values={form.mechanics.attributes} />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {ATTRIBUTE_CATALOG.map((attribute) => {
            const value = form.mechanics.attributes[attribute.id];
            const classification = DIE_CATALOG.find((die) => die.value === value)?.classification;
            return (
              <div key={attribute.id} className="rounded-lg border border-[var(--border)] p-3">
                <DieSelector label={attribute.label} value={value} disabled={!isMaster} onChange={(next) => setAttribute(attribute.id, next)} />
                <p className="mt-2 text-xs text-[var(--muted)]">Classificação: {classification ?? "não definida"}</p>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Etnia e talento étnico" description="A seleção e as escolhas são manuais; nenhum talento ou efeito é concedido automaticamente.">
        <div className="grid gap-4 sm:grid-cols-2">
          <CatalogSelectField id="ethnicity" label="Etnia" value={ethnicityFieldValue} options={ethnicityOptions} readOnly={!isMaster} onChange={(value) => setMechanicsText("ethnicity", value)} helpText="As etnias são agrupadas por grupo étnico; grupos não são opções selecionáveis e talentos não são concedidos automaticamente." />
          {selectedEthnicGroup && !selectedEthnicity ? <p className="sm:col-span-2 text-xs text-[var(--muted)]">O valor legado “{selectedEthnicGroup.name}” foi preservado; agora esse nome representa um grupo étnico, não uma etnia selecionável.</p> : null}
          <CatalogSelectField id="ethnic-talent" label="Talento étnico (registro manual)" value={form.mechanics.ethnicTalent} options={ethnicTalentOptions} readOnly={!isMaster} onChange={(value) => setMechanicsText("ethnicTalent", value)} helpText="A referência da etnia selecionada é informativa; o talento não é preenchido automaticamente." />
          {referencedEthnicTalent ? <details className="sm:col-span-2 rounded-md border border-[var(--border)] p-3 text-sm"><summary className="cursor-pointer">Talento documentado para {selectedEthnicity?.name}: {referencedEthnicTalent.name}</summary><p className="mt-2 text-[var(--muted)]">{referencedEthnicTalent.description}</p></details> : null}
          <details className="sm:col-span-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs">
            <summary className="cursor-pointer text-[var(--muted)]">Consultar descrições dos grupos étnicos</summary>
            <div className="mt-2 space-y-2">{ETHNIC_GROUP_CATALOG.map((group) => <details key={group.id}><summary className="cursor-pointer">{group.name}</summary><p className="mt-1 leading-5 text-[var(--muted)]">{group.description}</p></details>)}</div>
          </details>
          <div className="sm:col-span-2">
            <FormField id="ethnic-choices" label="Escolhas adicionais exigidas pelo talento (quando houver)" value={form.mechanics.ethnicChoices} multiline readOnly={!isMaster} onChange={(value) => setMechanicsText("ethnicChoices", value)} />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Perícias">
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <CatalogSelectField id="origin" label="Origem" value={form.mechanics.origin} options={originOptions} readOnly={!isMaster} onChange={(value) => setMechanicsText("origin", value)} helpText="Trocar a origem não altera perícias já registradas." />
            <FormField id="level" label="Nível" value={form.mechanics.level} readOnly={!isMaster} onChange={(value) => setMechanicsText("level", value)} />
          </div>
          {selectedOrigin?.description ? <p className="text-sm text-[var(--muted)]">{selectedOrigin.description}</p> : null}

          {selectedOrigin?.skillOptions.length ? (
            <div className="rounded-md border border-[var(--border)] p-3 text-sm">
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Perícias disponibilizadas pela origem</p>
              <ul className="mt-2 space-y-1">{selectedOrigin.skillOptions.map((option, index) => <li key={`${selectedOrigin.id}-${index}`}>{option.type === "skill" ? ethnicSkillOption(option.skillId)?.label ?? option.skillId : option.type === "category" ? <>{option.label}: {SKILL_CATALOG.filter((entry) => entry.category === option.category).map((entry) => entry.name).join(" · ")}</> : option.name}</li>)}</ul>
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-[var(--border)] p-3">
              <p className="mb-3 text-xs text-[var(--muted)]">Os nomes das quatro perícias da origem não constam no catálogo fornecido. Opções anteriores e escolhas registradas são preservadas.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {visibleOriginSkillOptions.map((value, index) => (
                  <FormField
                    key={index}
                    id={`origin-skill-option-${index}`}
                    label={`Opção de perícia da origem ${index + 1}`}
                    value={value}
                    readOnly={!isMaster}
                    onChange={isMaster ? (next) => {
                      const options = [...visibleOriginSkillOptions];
                      options[index] = next;
                      setMechanicsStrings("originSkillOptions", options);
                    } : undefined}
                  />
                ))}
              </div>
            </div>
          )}

          <SkillEntryEditor
            label="Perícias de origem"
            entries={form.mechanics.originSkills}
            options={originSkillSelectOptions}
            readOnly={!isMaster}
            initialSlots={2}
            onChange={isMaster ? (entries) => setSkillEntries("originSkills", entries) : undefined}
            guidance="O guia orienta escolher duas das quatro opções: uma com d10 e outra com d8. Isso não bloqueia ajustes manuais."
          />
          <DiceReferencePool label="Dados de origem · referência" available={["d10", "d8"]} assigned={form.mechanics.originSkills.map((entry) => entry.die)} />

          <div className="rounded-lg border border-[var(--border)] p-3">
            <h3 className="text-sm font-semibold">Perícias de aprendizado</h3>
            {learningDiceReference ? <DiceReferencePool label={`Dados de referência para Mente ${form.mechanics.attributes.mente}`} available={learningDiceReference} assigned={form.mechanics.learningSkills.map((entry) => entry.die)} /> : <p className="mt-2 text-xs text-[var(--muted)]">Registre Mente como d4, d6, d8 ou d10 para consultar a tabela de orientação.</p>}
            <p className="mt-2 text-xs text-[var(--muted)]">Alterar Mente não apaga nem modifica perícias existentes. Perícias não treinadas utilizam d4.</p>
          </div>

          <SkillEntryEditor
            label="Distribuição de aprendizado"
            entries={form.mechanics.learningSkills}
            options={learningSkillSelectOptions}
            readOnly={!isMaster}
            onChange={isMaster ? (entries) => setSkillEntries("learningSkills", entries) : undefined}
            guidance="Perícias selecionadas na origem não aparecem nas sugestões documentadas. Entradas manuais duplicadas são avisadas, não bloqueadas."
          />
          {duplicateLearningSkills.length > 0 ? <p role="status" className="text-xs text-amber-200">Há perícias duplicadas entre origem e aprendizado: {duplicateLearningSkills.join(", ")}</p> : null}

          <SkillEntryEditor
            label="Perícias adicionais"
            entries={form.mechanics.additionalSkills}
            options={skillOptions}
            readOnly={!isMaster}
            onChange={isMaster ? (entries) => setSkillEntries("additionalSkills", entries) : undefined}
            guidance="Use para perícias adquiridas por talentos, habilidades ou outros meios. Ofício e Artes podem incluir especialidade no próprio nome, como Ofício (Ferraria)."
          />

          {form.mechanics.legacySkills ? (
            <details className="rounded-md border border-[var(--border)] px-3 py-2">
              <summary className="cursor-pointer text-xs text-[var(--muted)]">Registros anteriores preservados</summary>
              <p className="mt-2 text-xs text-[var(--muted)]">Nenhum dado foi apagado. Registros antigos não indicam se são de origem ou aprendizado e não foram reclassificados.</p>
              {form.mechanics.legacySkills ? <FormField id="legacy-skills" label="Perícias anteriores" value={form.mechanics.legacySkills} multiline readOnly /> : null}
            </details>
          ) : null}
        </div>
      </SectionCard>

      <SectionCard title="Perfil">
        <CatalogSelectField id="profile" label="Perfil" value={form.mechanics.profile} options={profileOptions} readOnly={!isMaster} onChange={(value) => setMechanicsText("profile", value)} />
        {selectedProfile ? (
          <div className="mt-3 rounded-md border border-[var(--border)] p-3 text-sm">
            <p>Habilidade de perfil: <strong>{selectedProfile.ability}</strong></p>
            <details className="mt-1 text-xs"><summary className="cursor-pointer text-[var(--accent)]">Consultar descrição da habilidade</summary><p className="mt-1">{selectedProfile.abilityDescription}</p></details>
            <p className="mt-1">PE inicial de referência: <strong className="tabular-nums">{selectedProfile.initialEssence}</strong>. O valor na ficha não é alterado automaticamente.</p>
            <details className="mt-1 text-xs"><summary className="cursor-pointer text-[var(--accent)]">Consultar descrição do perfil</summary><p className="mt-1 text-[var(--muted)]">{selectedProfile.description}</p></details>
          </div>
        ) : null}
        <div className="mt-4">
          <CatalogSelectField id="profile-ability" label="Habilidade de perfil (registro manual)" value={form.mechanics.profileAbility} options={profileAbilityOptions} readOnly={!isMaster} onChange={(value) => setMechanicsText("profileAbility", value)} helpText="A seleção do perfil não altera esta habilidade automaticamente." />
        </div>
      </SectionCard>

      <SectionCard title="Talentos">
        <div className="space-y-4">
          <CatalogEntryList id="talent" label="Talentos registrados" values={form.mechanics.talentSelections} options={talentOptions} readOnly={!isMaster} onChange={isMaster ? (values) => setMechanicsStrings("talentSelections", values) : undefined} />
          {form.mechanics.legacyTalents ? (
            <details className="rounded-md border border-[var(--border)] px-3 py-2">
              <summary className="cursor-pointer text-xs text-[var(--muted)]">Talentos anteriores preservados</summary>
              <FormField id="legacy-talents" label="Registros existentes" value={form.mechanics.legacyTalents} multiline readOnly />
            </details>
          ) : null}
          {TALENT_CATALOG.length === 0 ? <p className="text-xs text-[var(--muted)]">O documento disponível não contém o catálogo completo de talentos. Valores existentes permanecem preservados.</p> : null}
        </div>
      </SectionCard>

      <SectionCard title="Trilhas e habilidades de treinamento">
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted)]">Nível atual: {form.mechanics.level || "não informado"}. Para nível 1, o guia orienta escolher três habilidades. A escolha é manual; não há concessão automática ou validação de desbloqueio.</p>
          <TrainingAbilityEditor entries={form.mechanics.trainingAbilities} trackOptions={trackOptions} abilityOptions={trainingAbilityOptions} readOnly={!isMaster} initialSlots={3} onChange={isMaster ? setTrainingAbilities : undefined} />
          {form.mechanics.legacyTrainingTracks || form.mechanics.legacyAbilities ? (
            <details className="rounded-md border border-[var(--border)] px-3 py-2">
              <summary className="cursor-pointer text-xs text-[var(--muted)]">Trilhas/habilidades anteriores preservadas</summary>
              {form.mechanics.legacyTrainingTracks ? <FormField id="legacy-tracks" label="Trilhas anteriores" value={form.mechanics.legacyTrainingTracks} multiline readOnly /> : null}
              {form.mechanics.legacyAbilities ? <FormField id="legacy-abilities" label="Habilidades anteriores" value={form.mechanics.legacyAbilities} multiline readOnly /> : null}
            </details>
          ) : null}
          <p className="text-xs text-[var(--muted)]">Catálogo: {TRAINING_CATALOG.length} trilhas e {TRAINING_ABILITY_CATALOG.length} habilidades documentadas. Requisitos e condições são apenas informativos.</p>
        </div>
      </SectionCard>

      <SectionCard title="Características secundárias" description="Campos manuais; alterar atributo ou Agilidade não recalcula valores.">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="natural-defense" label="Defesa Natural" value={form.mechanics.derived.naturalDefense} readOnly={!isMaster} onChange={isMaster ? (value) => setDerived("naturalDefense", value) : undefined} helpText="Referência contextual da tabela de Agilidade; o valor não é preenchido automaticamente." />
          <FormField id="displacement" label="Deslocamento" value={form.mechanics.derived.displacement} readOnly={!isMaster} onChange={isMaster ? (value) => setDerived("displacement", value) : undefined} helpText="Referência contextual da tabela de Agilidade; o valor não é preenchido automaticamente." />
          <FormField id="action-dice" label="Dados de Ação (manual)" value={form.mechanics.derived.actionDice} readOnly={!isMaster} onChange={isMaster ? (value) => setDerived("actionDice", value) : undefined} helpText="A referência inicial é 3 por rodada; este campo não é preenchido automaticamente." />
        </div>
        {DEFENSE_AND_MOVEMENT_BY_AGILITY[form.mechanics.attributes.agilidade] ? (
          <p className="mt-3 text-xs text-[var(--muted)]">
            Referência para Agilidade {form.mechanics.attributes.agilidade}: Defesa {DEFENSE_AND_MOVEMENT_BY_AGILITY[form.mechanics.attributes.agilidade].defense}, deslocamento {DEFENSE_AND_MOVEMENT_BY_AGILITY[form.mechanics.attributes.agilidade].movement}. Não preenchido automaticamente.
          </p>
        ) : null}
      </SectionCard>

      <SectionCard title="Idiomas" description="Registros informativos; nenhum idioma ou dialeto é concedido automaticamente.">
        <p className="mb-3 text-xs text-[var(--muted)]">Na criação, personagens provenientes do Império recebem como orientação a Língua Imperial e um dialeto nativo definido pela formação cultural. O mestre pode ajustar os registros; a etnia e o reino não determinam o dialeto.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={form.mechanics.languages.imperialKnown} disabled={!isMaster} onChange={(event) => setLanguageKnowledge("imperialKnown", event.target.checked)} />
            Conhece a Língua Imperial
          </label>
          <CatalogSelectField
            id="native-dialect"
            label="Dialeto nativo"
            value={form.mechanics.languages.nativeDialect}
            options={dialectOptions}
            readOnly={!isMaster}
            onChange={(value) => setLanguageKnowledge("nativeDialect", value)}
            helpText="Goëdrim e Fanari agrupam dialetos; um dialeto não implica domínio da língua inteira ou dos demais dialetos."
          />
          <div className="sm:col-span-2">
            <p className="mb-2 text-xs text-[var(--muted)]">
              Idiomas/dialetos adicionais registrados: <strong className="tabular-nums text-[var(--foreground)]">{form.mechanics.languages.additionalLanguages.filter((value) => value.trim()).length}</strong> · referência para Mente {form.mechanics.attributes.mente || "não definida"}: <strong className="tabular-nums text-[var(--foreground)]">{ADDITIONAL_LANGUAGES_BY_MIND[form.mechanics.attributes.mente] ?? "—"}</strong>. É uma referência, sem limite obrigatório.
            </p>
            <CatalogEntryList
              id="additional-languages"
              label="Idiomas e dialetos adicionais"
              values={form.mechanics.languages.additionalLanguages}
              options={additionalLanguageOptions}
              readOnly={!isMaster}
              onChange={isMaster ? (values) => setLanguageKnowledge("additionalLanguages", values) : undefined}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Informações narrativas">
        <div className="grid gap-4 sm:grid-cols-2">
          {([
            ["appearance", "Aparência"], ["history", "Histórico"], ["personality", "Personalidade"],
            ["motivations", "Motivações"], ["objectives", "Objetivos"], ["beliefs", "Crenças"],
            ["principles", "Princípios éticos"],
            ["personalNotes", "Anotações pessoais"],
          ] as const).map(([key, label]) => (
            <FormField key={key} id={`narrative-${key}`} label={label} value={form.playerData[key]} multiline onChange={(value) => setPlayerData(key, value)} />
          ))}
          <div className="sm:col-span-2">
            <CatalogSelectField id="realm-origin" label="Reino de formação / procedência" value={form.playerData.realmOrigin} options={realmOptions} onChange={(value) => setPlayerData("realmOrigin", value)} helpText="O catálogo oficial de reinos de formação ainda não foi fornecido; texto manual continua disponível." />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Recursos, moedas e modificadores">
        <p className="mb-4 text-xs text-[var(--muted)]">Valores digitados manualmente. Não há conversão, limite ou efeito automático.</p>
        <p className="mb-4 text-xs text-[var(--muted)]">Referências: 1 PO = 10 PP = 100 PC; orçamento inicial de equipamentos: 40 PO; dinheiro inicial: 5 PO. Nenhum valor é concedido ou convertido automaticamente.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {([
            ["pv", "PV atual"], ["pvMax", "PV máximo (manual)"],
            ["pe", "PE atual"], ["peMax", "PE máximo (manual)"],
            ["pm", "PM atual"], ["pmMax", "PM máximo (manual)"], ["moral", "Moral"],
            ["copper", "Moedas de cobre"], ["silver", "Moedas de prata"], ["gold", "Moedas de ouro"],
          ] as const).map(([key, label]) => (
            <FormField key={key} id={`resource-${key}`} label={label} value={form.playerData.resources[key]} inputMode="decimal" readOnly={!isMaster && ["pvMax", "peMax", "pmMax"].includes(key)} onChange={(value) => setPlayerData(key, value)} />
          ))}
          <div className="sm:col-span-2 lg:col-span-4">
            <FormField id="resource-modifiers" label="Modificadores / observações (registro manual)" value={form.playerData.resources.modifiers} multiline onChange={(value) => setPlayerData("modifiers", value)} helpText="Registre valores, origem e observações manualmente. A ficha não aplica modificadores nem recalcula recursos." />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Equipamentos e inventário">
        <div className="space-y-4">
          {form.items.map((item, index) => (
            <div key={index} className="grid gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-2 lg:grid-cols-3">
              <CatalogSelectField id={`item-name-${index}`} label="Item / equipamento" value={item.itemName} options={equipmentOptions} onChange={(value) => updateItem(index, "itemName", value)} helpText="O catálogo é uma referência; escolher um item não aplica propriedades, preços ou efeitos automaticamente." />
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
          <p className="text-xs text-[var(--muted)]">Catálogo com {EQUIPMENT_CATALOG.length} outros equipamentos, {WEAPON_CATALOG.length} registros de armas, {ARMOR_CATALOG.length} armaduras e {SHIELD_CATALOG.length} escudos. Quantidade, estado de equipado e durabilidade são mantidos manualmente.</p>
          <details className="rounded-md border border-[var(--border)] px-3 py-2">
            <summary className="cursor-pointer text-xs text-[var(--muted)]">Referência de preços de serviços (não são itens de inventário)</summary>
            <div className="mt-2 space-y-1 text-xs">{SERVICE_CATALOG.map((service) => <p key={service.id}><strong>{service.name}</strong> · {service.category} · {service.unit} · {service.price}</p>)}</div>
          </details>
          <details className="rounded-md border border-[var(--border)] px-3 py-2">
            <summary className="cursor-pointer text-xs text-[var(--muted)]">Consultar regras de armaduras</summary>
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-[var(--muted)]">{ARMOR_CATALOG_RULES.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          </details>
          <details className="rounded-md border border-[var(--border)] px-3 py-2">
            <summary className="cursor-pointer text-xs text-[var(--muted)]">Consultar regras de escudos</summary>
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-[var(--muted)]">{SHIELD_CATALOG_RULES.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          </details>
        </div>
      </SectionCard>

      <SectionCard title="Condições">
        <div className="space-y-4">
          {form.conditions.map((condition, index) => (
            <div key={index} className="grid gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-3">
              <CatalogSelectField id={`condition-name-${index}`} label="Condição" value={condition.conditionName} options={conditionOptions} onChange={(value) => updateCondition(index, "conditionName", value)} helpText="Seleção e efeitos são registros consultáveis. A ficha não aplica condições ou efeitos automaticamente." />
              <FormField id={`condition-intensity-${index}`} label="Intensidade / nível (manual)" value={condition.intensity} onChange={(value) => updateCondition(index, "intensity", value)} helpText="Consulte as intensidades documentadas; o campo permanece livre e não valida efeitos." />
              <FormField id={`condition-details-${index}`} label="Detalhes" value={condition.details} onChange={(value) => updateCondition(index, "details", value)} />
              <button type="button" onClick={() => setForm((current) => ({ ...current, conditions: current.conditions.filter((_, conditionIndex) => conditionIndex !== index) }))} className="text-left text-sm text-red-300 hover:text-red-200">Remover condição</button>
            </div>
          ))}
          <button type="button" onClick={() => setForm((current) => ({ ...current, conditions: [...current.conditions, { conditionName: "", intensity: "", details: "" }] }))} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)]">Adicionar condição</button>
          <details className="rounded-md border border-[var(--border)] px-3 py-2 text-xs">
            <summary className="cursor-pointer text-[var(--muted)]">Consultar regras gerais das condições</summary>
            <ul className="mt-2 list-inside list-disc space-y-1 text-[var(--muted)]">{CONDITION_GENERAL_RULES.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          </details>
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
    {guideOpen ? <CreationGuide onClose={() => setGuideOpen(false)} /> : null}
    </div>
  );
}
