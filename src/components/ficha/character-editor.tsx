"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ADDITIONAL_LANGUAGES_BY_MIND, ARMOR_CATALOG_RULES, ATTRIBUTE_CATALOG, CONDITION_CATALOG, CONDITION_GENERAL_RULES, DEFENSE_AND_MOVEMENT_BY_AGILITY, DIALECT_CATALOG, DIE_CATALOG, ETHNIC_GROUP_CATALOG, ETHNICITY_CATALOG, ETHNIC_TALENT_CATALOG, findCatalogEntryByIdOrName, LANGUAGE_CATALOG, learningSkillCatalog, LEARNING_DICE_BY_MIND, ORIGIN_CATALOG, PROFILE_CATALOG, REALM_CATALOG, SERVICE_CATALOG, SHIELD_CATALOG_RULES, SKILL_CATALOG, TRAINING_ABILITY_CATALOG, TRAINING_CATALOG } from "@/data/rpg-catalogs";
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
import { CharacterPortrait, type CharacterPortraitHandle } from "@/components/ficha/character-portrait";
import { AttributeDicePool, DiceReferencePool, DieSelector } from "@/components/ficha/die-selector";
import { FormField } from "@/components/ficha/form-field";
import { InfoHint } from "@/components/ui/info-hint";
import { SkillEntryEditor } from "@/components/ficha/skill-entry-editor";
import { SectionCard } from "@/components/ui/section-card";
import { TrainingAbilityEditor } from "@/components/ficha/training-ability-editor";
import { EquipmentPicker } from "@/components/ficha/equipment-picker";
import { InventoryItemCard } from "@/components/ficha/inventory-item-card";
import { PlayerAccountSelect } from "@/components/ficha/player-account-select";
import { inventorySectionForItem, matchInventoryCatalogItem, type InventoryCatalogItem, type InventorySectionKey } from "@/lib/characters/inventory-catalog";
import type { CharacterEditorValue, CharacterItemInput, CharacterProfileOption, ManualSkillEntry } from "@/types/characters";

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
  const currentCharacterId = useRef(initial.id);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const [saveConflict, setSaveConflict] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [portraitQueued, setPortraitQueued] = useState(false);
  const [savedNewCharacterId, setSavedNewCharacterId] = useState<string | null>(null);
  const portraitRef = useRef<CharacterPortraitHandle>(null);
  const savingRef = useRef(false);
  const approvedNavigationRef = useRef(false);
  const approvedHistoryLeaveRef = useRef(false);
  const [equipmentPicker, setEquipmentPicker] = useState<{ section: InventorySectionKey | "all"; itemIndex: number | null; category?: string } | null>(null);
  const [inventorySearch, setInventorySearch] = useState("");
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState("all");
  const isMaster = mode === "mestre";
  const dirty = useMemo(() => JSON.stringify(form) !== savedSnapshot, [form, savedSnapshot]) || portraitQueued;
  const handlePortraitUploadSettled = useCallback((characterId: string, success: boolean) => {
    if (!success || savedNewCharacterId !== characterId) return;
    setSavedNewCharacterId(null);
    router.replace(`/mestre/personagens/${characterId}`);
  }, [router, savedNewCharacterId]);

  useEffect(() => {
    if (currentCharacterId.current === initial.id) return;
    currentCharacterId.current = initial.id;
    setForm(initial);
    setSavedSnapshot(JSON.stringify(initial));
    setPending(false);
    setFeedback(null);
    setFeedbackIsError(false);
    setSaveConflict(false);
    setGuideOpen(false);
    setPortraitQueued(false);
    setSavedNewCharacterId(null);
    setEquipmentPicker(null);
    setInventorySearch("");
    setInventoryCategoryFilter("all");
    savingRef.current = false;
  }, [initial]);

  useEffect(() => {
    if (!dirty) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      if (approvedNavigationRef.current) {
        approvedNavigationRef.current = false;
        return;
      }
      event.preventDefault();
      event.returnValue = "";
    };
    const approveNavigation = () => {
      approvedNavigationRef.current = true;
      window.setTimeout(() => { approvedNavigationRef.current = false; }, 1000);
    };
    const confirmLinkNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (new URL(anchor.href).href === window.location.href) return;
      if (window.confirm("Há alterações não salvas nesta ficha. Deseja sair sem salvá-las?")) {
        approveNavigation();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    };
    const confirmFormNavigation = (event: SubmitEvent) => {
      if (!(event.target instanceof HTMLFormElement) || event.target.dataset.characterEditor === "true") return;
      if (window.confirm("Há alterações não salvas nesta ficha. Deseja sair sem salvá-las?")) {
        approveNavigation();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    };
    const guardState = {
      ...(typeof window.history.state === "object" && window.history.state !== null ? window.history.state : {}),
      characterEditorUnsavedGuard: true,
    };
    window.history.pushState(guardState, "", window.location.href);
    const confirmHistoryNavigation = () => {
      if (approvedHistoryLeaveRef.current) {
        approvedHistoryLeaveRef.current = false;
        return;
      }
      if (window.confirm("Há alterações não salvas nesta ficha. Deseja sair sem salvá-las?")) {
        approvedHistoryLeaveRef.current = true;
        approveNavigation();
        window.history.back();
        return;
      }
      window.history.pushState(guardState, "", window.location.href);
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    window.addEventListener("popstate", confirmHistoryNavigation);
    document.addEventListener("click", confirmLinkNavigation, true);
    document.addEventListener("submit", confirmFormNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", warnBeforeLeaving);
      window.removeEventListener("popstate", confirmHistoryNavigation);
      document.removeEventListener("click", confirmLinkNavigation, true);
      document.removeEventListener("submit", confirmFormNavigation, true);
      if (window.history.state?.characterEditorUnsavedGuard === true) {
        const nextHistoryState = { ...window.history.state };
        delete nextHistoryState.characterEditorUnsavedGuard;
        window.history.replaceState(nextHistoryState, "", window.location.href);
      }
    };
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

  function updateItem(index: number, key: keyof CharacterItemInput, value: string | boolean) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item),
}));
    setFeedback(null);
  }

  function selectCatalogItem(entry: InventoryCatalogItem) {
    if (!equipmentPicker) return;
    if (equipmentPicker.itemIndex === null) {
      setForm((current) => ({
        ...current,
        items: [...current.items, { itemName: entry.id, details: "", category: "", section: "", quantity: "", isEquipped: false, durabilityCurrent: "", durabilityMax: "" }],
      }));
    } else {
      setForm((current) => ({
        ...current,
        items: current.items.map((item, index) => index === equipmentPicker.itemIndex
          ? { ...item, itemName: entry.id, category: "", section: "" }
          : item),
      }));
    }
    setEquipmentPicker(null);
  }

  function addCustomInventoryItem() {
    if (!equipmentPicker) return;
    if (equipmentPicker.itemIndex === null) {
      const section = equipmentPicker.section === "all" ? "inventory" : equipmentPicker.section;
      setForm((current) => ({
        ...current,
        items: [...current.items, { itemName: "", details: "", category: "", section, quantity: "", isEquipped: false, durabilityCurrent: "", durabilityMax: "" }],
      }));
    } else {
      setForm((current) => ({
        ...current,
        items: current.items.map((item, index) => {
          if (index !== equipmentPicker.itemIndex) return item;
          const match = matchInventoryCatalogItem(item.itemName);
          const manualName = match.status === "matched" ? match.item.name : item.itemName;
          const manualCategory = item.category || (match.status === "matched" ? match.item.category : "");
          return { ...item, itemName: manualName, category: manualCategory, section: equipmentPicker.section === "all" ? inventorySectionForItem(item) : equipmentPicker.section };
        }),
      }));
    }
    setEquipmentPicker(null);
  }

  function removeInventoryItem(index: number) {
    setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }));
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
    if (savingRef.current) return;
    savingRef.current = true;
    setPending(true);
    setFeedback(null);
    setFeedbackIsError(false);
    try {
      const result = isMaster
        ? await saveMasterCharacter(form)
        : await savePlayerCharacter({ id: form.id, version: form.version, data: { name: form.name, age: form.age, mechanics: form.mechanics, playerData: form.playerData, items: form.items, conditions: form.conditions } });
      if (!result.ok) {
        setFeedback(result.error);
        setFeedbackIsError(true);
        setSaveConflict(Boolean(result.conflict));
        return;
      }

      const creatingCharacter = isMaster && !form.id;
      const queuedPortrait = creatingCharacter && portraitQueued;
      const saved = { ...form, id: result.id, version: result.version ?? form.version };
      setForm(saved);
      setSavedSnapshot(JSON.stringify(saved));
      setSaveConflict(false);
      setFeedback(queuedPortrait ? "Ficha salva; enviando o retrato selecionado…" : "Alterações salvas.");
      if (creatingCharacter && queuedPortrait) {
        const portraitUploaded = await portraitRef.current?.uploadStaged(result.id);
        if (portraitUploaded) {
          router.replace(`/mestre/personagens/${result.id}`);
        } else {
          setSavedNewCharacterId(result.id);
          setFeedback("Ficha salva. O retrato não foi enviado; você pode tentar novamente ou abrir a ficha.");
          setFeedbackIsError(true);
        }
      } else if (creatingCharacter) {
        setSavedNewCharacterId(null);
        router.replace(`/mestre/personagens/${result.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setFeedback("Não foi possível salvar. Verifique a conexão e tente novamente.");
      setFeedbackIsError(true);
    } finally {
      savingRef.current = false;
      setPending(false);
    }
  }

  async function duplicate() {
    if (dirty && !window.confirm("Há alterações não salvas. A cópia será criada a partir da última versão salva e as alterações atuais serão descartadas ao abrir a cópia. Continuar?")) return;
    if (!form.id || !window.confirm("Criar uma ficha independente sem vínculo com jogador?")) return;
    setPending(true);
    setFeedback(null);
    setFeedbackIsError(false);
    try {
      const result = await duplicateMasterCharacter(form.id);
      if (!result.ok) {
        setFeedback(result.error);
        setFeedbackIsError(true);
        return;
      }
      router.push(`/mestre/personagens/${result.id}`);
      router.refresh();
    } catch {
      setFeedback("Não foi possível duplicar a ficha.");
      setFeedbackIsError(true);
    } finally {
      setPending(false);
    }
  }

  async function changeStatus(status: "arquivado" | "ativo") {
    if (!form.id) return;
    setPending(true);
    setFeedback(null);
    setFeedbackIsError(false);
    try {
      const result = status === "arquivado"
        ? await archiveMasterCharacter(form.id)
        : await restoreMasterCharacter(form.id);
      setFeedback(result.ok ? (status === "arquivado" ? "Ficha arquivada." : "Ficha restaurada.") : result.error);
      setFeedbackIsError(!result.ok);
      if (result.ok) {
        const updatedForm = { ...form, status, version: result.version ?? form.version };
        setForm(updatedForm);
        setSavedSnapshot((snapshot) => {
          try {
            return JSON.stringify({ ...(JSON.parse(snapshot) as CharacterEditorValue), status, version: result.version ?? form.version });
          } catch {
            return JSON.stringify(updatedForm);
          }
        });
        router.refresh();
      }
    } catch {
      setFeedback("Não foi possível atualizar o estado da ficha.");
      setFeedbackIsError(true);
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!form.id || !window.confirm(`Excluir definitivamente “${form.name || "ficha sem nome"}” e seus dados relacionados?${dirty ? " Há alterações não salvas que também serão descartadas." : ""}`)) return;
    setPending(true);
    setFeedback(null);
    setFeedbackIsError(false);
    try {
      const result = await deleteMasterCharacter({ id: form.id, confirmation: "EXCLUIR" });
      if (!result.ok) {
        setFeedback(result.error);
        setFeedbackIsError(true);
        return;
      }
      router.replace("/mestre/personagens");
      router.refresh();
    } catch {
      setFeedback("Não foi possível excluir a ficha.");
      setFeedbackIsError(true);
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
  const selectedEthnicityGroup = selectedEthnicity?.groupId
    ? ETHNIC_GROUP_CATALOG.find((group) => group.id === selectedEthnicity.groupId)
    : undefined;
  const ethnicitySummary = selectedEthnicity
    ? `${selectedEthnicityGroup ? `${selectedEthnicityGroup.name} · ` : ""}${selectedEthnicity.name}`
    : selectedEthnicGroup?.name ?? form.mechanics.ethnicity;
  const selectedRealm = findCatalogEntryByIdOrName(REALM_CATALOG, form.playerData.realmOrigin);
  const realmSummary = selectedRealm?.name ?? form.playerData.realmOrigin;
  const learningDiceReference = LEARNING_DICE_BY_MIND[form.mechanics.attributes.mente];
  const visibleOriginSkillOptions = Array.from(
    { length: Math.max(4, form.mechanics.originSkillOptions.length) },
    (_, index) => form.mechanics.originSkillOptions[index] ?? "",
  );
  const itemsBySection: Record<InventorySectionKey, Array<{ item: CharacterEditorValue["items"][number]; index: number }>> = {
    weapons: [],
    defense: [],
    inventory: [],
  };
  form.items.forEach((item, index) => itemsBySection[inventorySectionForItem(item)].push({ item, index }));
  const inventoryCategories = [...new Set(itemsBySection.inventory.map(({ item }) => {
    const match = matchInventoryCatalogItem(item.itemName);
    return match.status === "matched" ? match.item.category : item.category.trim() || "Sem categoria";
  }))];
  const visibleInventoryItems = itemsBySection.inventory.filter(({ item }) => {
    const match = matchInventoryCatalogItem(item.itemName);
    const category = match.status === "matched" ? match.item.category : item.category.trim() || "Sem categoria";
    const text = `${item.itemName} ${category} ${item.details}`.toLocaleLowerCase();
    return text.includes(inventorySearch.trim().toLocaleLowerCase()) && (inventoryCategoryFilter === "all" || category === inventoryCategoryFilter);
  });

  return (
    <div className={guideOpen ? "grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.8fr)]" : "block"}>
    <form key={form.id ?? "new-character"} data-character-editor="true" onSubmit={(event) => { event.preventDefault(); void save(); }} className="space-y-5">
      <div className="flex justify-end">
        <button type="button" aria-expanded={guideOpen} onClick={() => setGuideOpen((open) => !open)} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--accent)] hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
          {guideOpen ? "Ocultar guia de criação" : "Guia de Criação"}
        </button>
      </div>
      <CharacterPortrait
        ref={portraitRef}
        characterId={form.id}
        path={form.portraitPath}
        signedUrl={form.portraitUrl}
        characterName={form.name}
        ethnicity={ethnicitySummary}
        realmOfFormation={realmSummary}
        level={form.mechanics.level}
        onStagedFileChange={setPortraitQueued}
        onUploadSettled={handlePortraitUploadSettled}
      />
      {!isMaster ? <p className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs leading-5 text-[var(--muted)]">
        Esta é sua ficha vinculada: você pode editar seus dados e campos de jogo manualmente. Tipo, estado administrativo, vínculo e ações de gerenciamento continuam sob controle do mestre.
      </p> : null}
      <SectionCard title="Identificação">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="character-name" label="Nome" value={form.name} onChange={(value) => setTop("name", value)} />
          <FormField id="character-age" label="Idade" value={form.age} onChange={(value) => setTop("age", value)} />
          {isMaster ? (
            <>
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
            <div className="sm:col-span-2">
              <PlayerAccountSelect
                value={form.playerId}
                options={playerOptions}
                disabled={form.characterType === "npc"}
                onChange={(value) => setTop("playerId", value)}
              />
            </div>
            </>
          ) : (
            <>
            <FormField id="character-type" label="Tipo" value={form.characterType === "pj" ? "PJ" : "NPC"} readOnly />
            <FormField id="character-status" label="Estado" value={form.status} readOnly />
            </>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Atributos" description="Distribuição inicial orientativa; todos os valores são preenchidos manualmente.">
        <p className="mb-3 text-xs text-[var(--muted)]">A classificação acompanha o dado selecionado.<InfoHint text="A criação padrão usa d4, d6, d8 e d10 uma vez cada. A interface sinaliza a distribuição, mas não impede alterações manuais do mestre ou do jogador vinculado." /></p>
        <AttributeDicePool values={form.mechanics.attributes} />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {ATTRIBUTE_CATALOG.map((attribute) => {
            const value = form.mechanics.attributes[attribute.id];
            const classification = DIE_CATALOG.find((die) => die.value === value)?.classification;
            return (
              <div key={attribute.id} className="rounded-lg border border-[var(--border)] p-3">
                <DieSelector label={attribute.label} value={value} onChange={(next) => setAttribute(attribute.id, next)} />
                <p className="mt-2 text-xs text-[var(--muted)]">Classificação: {classification ?? "não definida"}</p>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Etnia e talento étnico" description="A seleção e as escolhas são manuais; nenhum talento ou efeito é concedido automaticamente.">
        <div className="grid gap-4 sm:grid-cols-2">
          <CatalogSelectField id="ethnicity" label="Etnia" value={ethnicityFieldValue} options={ethnicityOptions} onChange={(value) => setMechanicsText("ethnicity", value)} helpText="As etnias são agrupadas por grupo étnico; grupos não são opções selecionáveis e talentos não são concedidos automaticamente." />
          {selectedEthnicGroup && !selectedEthnicity ? <p className="sm:col-span-2 text-xs text-[var(--muted)]">O valor legado “{selectedEthnicGroup.name}” foi preservado; agora esse nome representa um grupo étnico, não uma etnia selecionável.</p> : null}
          <CatalogSelectField id="ethnic-talent" label="Talento étnico (registro manual)" value={form.mechanics.ethnicTalent} options={ethnicTalentOptions} onChange={(value) => setMechanicsText("ethnicTalent", value)} helpText="A referência da etnia selecionada é informativa; o talento não é preenchido automaticamente." />
          {referencedEthnicTalent ? <details className="sm:col-span-2 rounded-md border border-[var(--border)] p-3 text-sm"><summary className="cursor-pointer">Talento documentado para {selectedEthnicity?.name}: {referencedEthnicTalent.name}</summary><p className="mt-2 text-[var(--muted)]">{referencedEthnicTalent.description}</p></details> : null}
          <details className="sm:col-span-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs">
            <summary className="cursor-pointer text-[var(--muted)]">Consultar descrições dos grupos étnicos</summary>
            <div className="mt-2 space-y-2">{ETHNIC_GROUP_CATALOG.map((group) => <details key={group.id}><summary className="cursor-pointer">{group.name}</summary><p className="mt-1 leading-5 text-[var(--muted)]">{group.description}</p></details>)}</div>
          </details>
          <div className="sm:col-span-2">
            <FormField id="ethnic-choices" label="Escolhas adicionais exigidas pelo talento (quando houver)" value={form.mechanics.ethnicChoices} multiline onChange={(value) => setMechanicsText("ethnicChoices", value)} />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Perícias">
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <CatalogSelectField id="origin" label="Origem" value={form.mechanics.origin} options={originOptions} onChange={(value) => setMechanicsText("origin", value)} helpText="Trocar a origem não altera perícias já registradas." />
            <FormField id="level" label="Nível" value={form.mechanics.level} onChange={(value) => setMechanicsText("level", value)} />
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
                    onChange={(next) => {
                      const options = [...visibleOriginSkillOptions];
                      options[index] = next;
                      setMechanicsStrings("originSkillOptions", options);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <SkillEntryEditor
            label="Perícias de origem"
            entries={form.mechanics.originSkills}
            options={originSkillSelectOptions}
            initialSlots={2}
            onChange={(entries) => setSkillEntries("originSkills", entries)}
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
            onChange={(entries) => setSkillEntries("learningSkills", entries)}
            guidance="Perícias selecionadas na origem não aparecem nas sugestões documentadas. Entradas manuais duplicadas são avisadas, não bloqueadas."
          />
          {duplicateLearningSkills.length > 0 ? <p role="status" className="text-xs text-amber-200">Há perícias duplicadas entre origem e aprendizado: {duplicateLearningSkills.join(", ")}</p> : null}

          <SkillEntryEditor
            label="Perícias adicionais"
            entries={form.mechanics.additionalSkills}
            options={skillOptions}
            onChange={(entries) => setSkillEntries("additionalSkills", entries)}
            guidance="Use para perícias adquiridas por talentos, habilidades ou outros meios. Ofício e Artes podem incluir especialidade no próprio nome, como Ofício (Ferraria)."
          />

          {form.mechanics.legacySkills || form.mechanics.legacySpecializations || form.mechanics.legacyTalents ? (
            <details className="rounded-md border border-[var(--border)] px-3 py-2">
              <summary className="cursor-pointer text-xs text-[var(--muted)]">Registros anteriores preservados</summary>
              <p className="mt-2 text-xs text-[var(--muted)]">Nenhum dado foi apagado. Registros antigos não indicam se são de origem ou aprendizado e não foram reclassificados.</p>
              {form.mechanics.legacySkills ? <FormField id="legacy-skills" label="Perícias anteriores" value={form.mechanics.legacySkills} multiline onChange={(value) => setMechanicsText("legacySkills", value)} /> : null}
              {form.mechanics.legacySpecializations ? <FormField id="legacy-specializations" label="Especializações anteriores" value={form.mechanics.legacySpecializations} multiline onChange={(value) => setMechanicsText("legacySpecializations", value)} /> : null}
              {form.mechanics.legacyTalents ? <FormField id="legacy-talents" label="Talentos anteriores" value={form.mechanics.legacyTalents} multiline onChange={(value) => setMechanicsText("legacyTalents", value)} /> : null}
            </details>
          ) : null}
        </div>
      </SectionCard>

      <SectionCard title="Perfil">
        <CatalogSelectField id="profile" label="Perfil" value={form.mechanics.profile} options={profileOptions} onChange={(value) => setMechanicsText("profile", value)} />
        {selectedProfile ? (
          <div className="mt-3 rounded-md border border-[var(--border)] p-3 text-sm">
            <p>Habilidade de perfil: <strong>{selectedProfile.ability}</strong></p>
            <details className="mt-1 text-xs"><summary className="cursor-pointer text-[var(--accent)]">Consultar descrição da habilidade</summary><p className="mt-1">{selectedProfile.abilityDescription}</p></details>
            <p className="mt-1">PE inicial de referência: <strong className="tabular-nums">{selectedProfile.initialEssence}</strong>. O valor na ficha não é alterado automaticamente.</p>
            <details className="mt-1 text-xs"><summary className="cursor-pointer text-[var(--accent)]">Consultar descrição do perfil</summary><p className="mt-1 text-[var(--muted)]">{selectedProfile.description}</p></details>
          </div>
        ) : null}
        <div className="mt-4">
          <CatalogSelectField id="profile-ability" label="Habilidade de perfil (registro manual)" value={form.mechanics.profileAbility} options={profileAbilityOptions} onChange={(value) => setMechanicsText("profileAbility", value)} helpText="A seleção do perfil não altera esta habilidade automaticamente." />
        </div>
      </SectionCard>

      <SectionCard title="Trilhas e habilidades de treinamento">
        <div className="space-y-4">
          <p className="text-xs text-[var(--muted)]">Nível atual: {form.mechanics.level || "não informado"}. Para nível 1, o guia orienta escolher três habilidades. A escolha é manual; não há concessão automática ou validação de desbloqueio.</p>
          <TrainingAbilityEditor entries={form.mechanics.trainingAbilities} trackOptions={trackOptions} abilityOptions={trainingAbilityOptions} initialSlots={3} onChange={setTrainingAbilities} />
          {form.mechanics.legacyTrainingTracks || form.mechanics.legacyAbilities ? (
            <details className="rounded-md border border-[var(--border)] px-3 py-2">
              <summary className="cursor-pointer text-xs text-[var(--muted)]">Trilhas/habilidades anteriores preservadas</summary>
              {form.mechanics.legacyTrainingTracks ? <FormField id="legacy-tracks" label="Trilhas anteriores" value={form.mechanics.legacyTrainingTracks} multiline onChange={(value) => setMechanicsText("legacyTrainingTracks", value)} /> : null}
              {form.mechanics.legacyAbilities ? <FormField id="legacy-abilities" label="Habilidades anteriores" value={form.mechanics.legacyAbilities} multiline onChange={(value) => setMechanicsText("legacyAbilities", value)} /> : null}
            </details>
          ) : null}
          <p className="text-xs text-[var(--muted)]">Catálogo: {TRAINING_CATALOG.length} trilhas e {TRAINING_ABILITY_CATALOG.length} habilidades documentadas. Requisitos e condições são apenas informativos.</p>
        </div>
      </SectionCard>

      <SectionCard title="Características secundárias" description="Campos manuais; alterar atributo ou Agilidade não recalcula valores.">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="natural-defense" label="Defesa Natural" value={form.mechanics.derived.naturalDefense} onChange={(value) => setDerived("naturalDefense", value)} helpText="Referência contextual da tabela de Agilidade; o valor não é preenchido automaticamente." />
          <FormField id="displacement" label="Deslocamento" value={form.mechanics.derived.displacement} onChange={(value) => setDerived("displacement", value)} helpText="Referência contextual da tabela de Agilidade; o valor não é preenchido automaticamente." />
          <FormField id="action-dice" label="Dados de Ação (manual)" value={form.mechanics.derived.actionDice} onChange={(value) => setDerived("actionDice", value)} helpText="A referência inicial é 3 por rodada; este campo não é preenchido automaticamente." />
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
            <input type="checkbox" checked={form.mechanics.languages.imperialKnown} onChange={(event) => setLanguageKnowledge("imperialKnown", event.target.checked)} />
            Conhece a Língua Imperial
          </label>
          <CatalogSelectField
            id="native-dialect"
            label="Dialeto nativo"
            value={form.mechanics.languages.nativeDialect}
            options={dialectOptions}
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
              onChange={(values) => setLanguageKnowledge("additionalLanguages", values)}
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
            <CatalogSelectField id="realm-origin" label="Reino de formação / procedência" value={form.playerData.realmOrigin} options={realmOptions} onChange={(value) => setPlayerData("realmOrigin", value)} helpText="Registro manual, sem efeitos automáticos." />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Recursos e modificadores">
        <p className="mb-4 text-xs text-[var(--muted)]">Valores digitados manualmente. Não há limite, efeito ou cálculo automático.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {([
            ["pv", "PV atual"], ["pvMax", "PV máximo (manual)"],
            ["pe", "PE atual"], ["peMax", "PE máximo (manual)"],
            ["pm", "PM atual"], ["pmMax", "PM máximo (manual)"], ["moral", "Moral"],
          ] as const).map(([key, label]) => (
            <FormField key={key} id={`resource-${key}`} label={label} value={form.playerData.resources[key]} inputMode="decimal" onChange={(value) => setPlayerData(key, value)} />
          ))}
          <div className="sm:col-span-2 lg:col-span-4">
            <FormField id="resource-modifiers" label="Modificadores mecânicos (registro manual)" value={form.playerData.resources.modifiers} multiline onChange={(value) => setPlayerData("modifiers", value)} helpText="Registre valores, origem e observações manualmente. A ficha não aplica modificadores nem recalcula recursos." />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Armas">
        <div className="space-y-3">
          {itemsBySection.weapons.map(({ item, index }) => <InventoryItemCard key={`weapons-${index}`} item={item} index={index} onUpdate={updateItem} onRemove={removeInventoryItem} onEditCatalog={(itemIndex) => setEquipmentPicker({ section: "all", itemIndex })} />)}
          {itemsBySection.weapons.length === 0 ? <p className="text-sm text-[var(--muted)]">Nenhuma arma registrada.</p> : null}
          <button type="button" onClick={() => setEquipmentPicker({ section: "weapons", itemIndex: null })} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Adicionar arma</button>
        </div>
      </SectionCard>

      <SectionCard title="Armaduras e escudos">
        <div className="space-y-3">
          {itemsBySection.defense.map(({ item, index }) => <InventoryItemCard key={`defense-${index}`} item={item} index={index} onUpdate={updateItem} onRemove={removeInventoryItem} onEditCatalog={(itemIndex) => setEquipmentPicker({ section: "all", itemIndex })} />)}
          {itemsBySection.defense.length === 0 ? <p className="text-sm text-[var(--muted)]">Nenhuma armadura ou escudo registrado.</p> : null}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setEquipmentPicker({ section: "defense", itemIndex: null, category: "Armaduras" })} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Adicionar armadura</button>
            <button type="button" onClick={() => setEquipmentPicker({ section: "defense", itemIndex: null, category: "Escudos" })} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Adicionar escudo</button>
          </div>
          <details className="rounded-md border border-[var(--border)] px-3 py-2">
            <summary className="cursor-pointer text-xs text-[var(--muted)]">Consultar referência de proteção e reparos</summary>
            <div className="mt-3 space-y-3 text-xs text-[var(--muted)]">
              <ul className="list-inside list-disc space-y-1">{ARMOR_CATALOG_RULES.map((rule) => <li key={rule}>{rule}</li>)}</ul>
              <ul className="list-inside list-disc space-y-1">{SHIELD_CATALOG_RULES.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            </div>
          </details>
        </div>
      </SectionCard>

      <SectionCard title="Inventário">
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">Pesquisar itens
              <input type="search" value={inventorySearch} onChange={(event) => setInventorySearch(event.target.value)} className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-sm focus:border-[var(--accent)]" />
            </label>
            <label className="block text-sm">Filtrar por categoria
              <select value={inventoryCategoryFilter} onChange={(event) => setInventoryCategoryFilter(event.target.value)} className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
                <option value="all">Todas</option>
                {inventoryCategories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
          </div>
          <div className="space-y-2">
            {visibleInventoryItems.map(({ item, index }) => <InventoryItemCard key={`inventory-${index}`} item={item} index={index} onUpdate={updateItem} onRemove={removeInventoryItem} onEditCatalog={(itemIndex) => setEquipmentPicker({ section: "all", itemIndex })} />)}
            {itemsBySection.inventory.length === 0 ? <p className="text-sm text-[var(--muted)]">Nenhum item no inventário.</p> : null}
            {itemsBySection.inventory.length > 0 && visibleInventoryItems.length === 0 ? <p className="text-sm text-[var(--muted)]">Nenhum item corresponde à pesquisa ou categoria selecionada.</p> : null}
          </div>
          <button type="button" onClick={() => setEquipmentPicker({ section: "inventory", itemIndex: null })} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Adicionar item ao inventário</button>
        </div>
      </SectionCard>

      <SectionCard title="Riquezas">
        <p className="mb-3 text-xs text-[var(--muted)]">Registro manual, sem conversões, descontos ou concessões automáticas. Referência: 1 PO = 10 PP = 100 PC; orçamento inicial de equipamentos: 40 PO; dinheiro inicial: 5 PO.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {([
            ["gold", "Peças de ouro"], ["silver", "Peças de prata"], ["copper", "Peças de cobre"],
          ] as const).map(([key, label]) => <FormField key={key} id={`wealth-${key}`} label={label} value={form.playerData.resources[key]} inputMode="decimal" onChange={(value) => setPlayerData(key, value)} />)}
        </div>
        <details className="mt-3 rounded-md border border-[var(--border)] px-3 py-2">
          <summary className="cursor-pointer text-xs text-[var(--muted)]">Referência de preços de serviços (não são itens de inventário)</summary>
          <div className="mt-2 space-y-1 text-xs">{SERVICE_CATALOG.map((service) => <p key={service.id}><strong>{service.name}</strong> · {service.category} · {service.unit} · {service.price}</p>)}</div>
        </details>
      </SectionCard>

      <SectionCard title="Condições">
        <div className="space-y-4">
          {form.conditions.map((condition, index) => (
            <div key={index} className="grid gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-3">
              <CatalogSelectField id={`condition-name-${index}`} label="Condição" value={condition.conditionName} options={conditionOptions} onChange={(value) => updateCondition(index, "conditionName", value)} helpText="Seleção e efeitos são registros consultáveis. A ficha não aplica condições ou efeitos automaticamente." />
              <FormField id={`condition-intensity-${index}`} label="Intensidade / nível (manual)" value={condition.intensity} onChange={(value) => updateCondition(index, "intensity", value)} helpText="Consulte as intensidades documentadas; o campo permanece livre e não valida efeitos." />
              <FormField id={`condition-details-${index}`} label="Detalhes" value={condition.details} onChange={(value) => updateCondition(index, "details", value)} />
              <button type="button" onClick={() => setForm((current) => ({ ...current, conditions: current.conditions.filter((_, conditionIndex) => conditionIndex !== index) }))} className="min-h-11 text-left text-sm text-red-300 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Remover condição</button>
            </div>
          ))}
          <button type="button" onClick={() => setForm((current) => ({ ...current, conditions: [...current.conditions, { conditionName: "", intensity: "", details: "" }] }))} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Adicionar condição</button>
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
        <button type="submit" disabled={pending} className="min-h-11 rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[#17150f] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-60">
          {pending ? "Salvando…" : "Salvar alterações"}
        </button>
        {dirty ? <span className="text-xs text-amber-200" aria-live="polite">Há alterações não salvas.</span> : !feedback ? <span className="text-xs text-[var(--muted)]" aria-live="polite">Sem alterações pendentes.</span> : null}
        {feedback ? <span role={feedbackIsError ? "alert" : "status"} className={`text-xs ${feedbackIsError ? "text-red-300" : "text-emerald-200"}`}>{feedback}</span> : null}
        {saveConflict && !feedback ? <span role="alert" className="text-xs text-red-300">Esta versão ficou desatualizada; suas alterações locais continuam preservadas.</span> : null}
        {saveConflict ? <button type="button" onClick={() => {
          if (!window.confirm("Recarregar a versão atual descartará suas alterações locais. Deseja continuar?")) return;
          approvedNavigationRef.current = true;
          window.location.reload();
        }} className="min-h-10 rounded-md border border-amber-700 px-3 py-2 text-xs text-amber-100 hover:bg-amber-950/40">Descartar alterações locais e recarregar</button> : null}
        {savedNewCharacterId ? <button type="button" onClick={() => { const id = savedNewCharacterId; setSavedNewCharacterId(null); router.replace(`/mestre/personagens/${id}`); }} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs text-[var(--accent)] hover:border-[var(--accent)]">Abrir ficha salva</button> : null}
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
    {equipmentPicker ? <EquipmentPicker
      key={`${equipmentPicker.section}:${equipmentPicker.category ?? "all"}`}
      section={equipmentPicker.section}
      defaultCategory={equipmentPicker.category}
      title={equipmentPicker.itemIndex === null ? "Adicionar do catálogo" : "Alterar item"}
      onSelect={selectCatalogItem}
      onAddCustom={addCustomInventoryItem}
      onClose={() => setEquipmentPicker(null)}
    /> : null}
    {guideOpen ? <CreationGuide onClose={() => setGuideOpen(false)} /> : null}
    </div>
  );
}
