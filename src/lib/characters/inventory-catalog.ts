import {
  ARMOR_CATALOG,
  DAMAGE_TYPE_CATALOG,
  EQUIPMENT_CATALOG,
  SHIELD_CATALOG,
  SKILL_CATALOG,
  WEAPON_CATALOG,
  WEAPON_PROPERTY_CATALOG,
} from "../../data/rpg-catalogs";

export type InventorySectionKey = "weapons" | "defense" | "inventory";
export type InventoryCatalogItem = {
  id: string;
  name: string;
  section: InventorySectionKey;
  category: string;
  price: string;
  summary: string;
  reference: string;
};
export type InventoryCatalogMatch =
  | { status: "matched"; item: InventoryCatalogItem }
  | { status: "ambiguous"; items: readonly InventoryCatalogItem[] }
  | { status: "none" };

const weaponSkillByCategory: Record<string, string> = {
  "Armas Leves": "armas-leves",
  "Armas Pesadas": "armas-pesadas",
  "Armas de Disparo": "armas-de-disparo",
  "Armas de Arremesso": "arremesso",
};

export const INVENTORY_CATALOG: readonly InventoryCatalogItem[] = [
  ...WEAPON_CATALOG.map((weapon) => {
    const skill = SKILL_CATALOG.find((entry) => entry.id === weaponSkillByCategory[weapon.category]);
    const damageType = DAMAGE_TYPE_CATALOG.find((entry) => entry.name === weapon.damageType);
    const properties = weapon.properties.map((property) => {
      const definition = WEAPON_PROPERTY_CATALOG.find((known) => property === known.name || property.startsWith(`${known.name} (`));
      return definition ? `${definition.name}: ${definition.description}` : property;
    });
    return {
      id: weapon.id,
      name: weapon.name,
      section: "weapons" as const,
      category: weapon.category,
      price: weapon.price,
      summary: `${weapon.damage} · ${weapon.damageType}${skill ? ` · ${skill.name}` : ""}${weapon.range ? ` · ${weapon.range}` : ""}`,
      reference: [
        `Preço de referência: ${weapon.price}`,
        `Dano: ${weapon.damage}`,
        `Tipo de dano: ${weapon.damageType}${damageType ? ` — ${damageType.description}` : ""}`,
        skill ? `Perícia associada: ${skill.name}` : "",
        weapon.range ? `Alcance efetivo: ${weapon.range}` : "",
        `Propriedades: ${properties.length ? properties.join("; ") : "—"}`,
      ].filter(Boolean).join("\n\n"),
    };
  }),
  ...ARMOR_CATALOG.map((armor) => ({
    id: armor.id,
    name: armor.name,
    section: "defense" as const,
    category: "Armaduras",
    price: armor.price,
    summary: `Absorção ${armor.absorption} · limite ${armor.absorptionLimit}`,
    reference: `Preço de referência: ${armor.price}\n\nDurabilidade máxima: ${armor.durability}\n\nAbsorção: ${armor.absorption}\n\nLimite de Absorção: ${armor.absorptionLimit}`,
  })),
  ...SHIELD_CATALOG.map((shield) => ({
    id: shield.id,
    name: shield.name,
    section: "defense" as const,
    category: "Escudos",
    price: shield.price,
    summary: `Bloqueio ${shield.blockBonus} · Físico mínimo ${shield.minimumPhysique}`,
    reference: `Preço de referência: ${shield.price}\n\nDurabilidade máxima: ${shield.durability}\n\nBônus de Bloqueio: ${shield.blockBonus}\n\nFísico mínimo: ${shield.minimumPhysique}`,
  })),
  ...EQUIPMENT_CATALOG.map((equipment) => ({
    id: equipment.id,
    name: equipment.name,
    section: "inventory" as const,
    category: equipment.category,
    price: equipment.price,
    summary: equipment.description ?? equipment.category,
    reference: [equipment.category, `Preço de referência: ${equipment.price}`, equipment.description ?? ""].filter(Boolean).join("\n\n"),
  })),
];

export const INVENTORY_SECTION_LABELS: Record<InventorySectionKey, string> = {
  weapons: "Armas",
  defense: "Armaduras e escudos",
  inventory: "Inventário",
};

export function matchInventoryCatalogItem(value: string): InventoryCatalogMatch {
  if (!value.trim()) return { status: "none" };
  const byId = INVENTORY_CATALOG.find((entry) => entry.id === value);
  if (byId) return { status: "matched", item: byId };
  const byName = INVENTORY_CATALOG.filter((entry) => entry.name.toLocaleLowerCase() === value.trim().toLocaleLowerCase());
  if (byName.length === 1) return { status: "matched", item: byName[0] };
  if (byName.length > 1) return { status: "ambiguous", items: byName };
  return { status: "none" };
}

export function inventorySectionForItem(item: { itemName: string; section?: string }): InventorySectionKey {
  const match = matchInventoryCatalogItem(item.itemName);
  if (match.status === "matched") return match.item.section;
  if (item.section === "weapons" || item.section === "defense" || item.section === "inventory") return item.section;
  return "inventory";
}
