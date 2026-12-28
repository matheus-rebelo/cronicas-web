import { describe, expect, it } from "vitest";
import { inventorySectionForItem, INVENTORY_CATALOG, matchInventoryCatalogItem } from "./inventory-catalog";

describe("inventory catalog matching and section classification", () => {
  it("has unique ids and keeps every official record in one section", () => {
    expect(INVENTORY_CATALOG).toHaveLength(214);
    expect(new Set(INVENTORY_CATALOG.map((entry) => entry.id)).size).toBe(INVENTORY_CATALOG.length);
    expect(INVENTORY_CATALOG.filter((entry) => entry.section === "weapons")).toHaveLength(36);
    expect(INVENTORY_CATALOG.filter((entry) => entry.section === "defense")).toHaveLength(12);
    expect(INVENTORY_CATALOG.filter((entry) => entry.section === "inventory")).toHaveLength(166);
    expect(INVENTORY_CATALOG.every((entry) => inventorySectionForItem({ itemName: entry.id, section: "" }) === entry.section)).toBe(true);
  });

  it("classifies official stable ids in their catalog sections", () => {
    expect(matchInventoryCatalogItem("espada-longa")).toMatchObject({ status: "matched", item: { section: "weapons" } });
    expect(matchInventoryCatalogItem("armadura-completa")).toMatchObject({ status: "matched", item: { section: "defense" } });
    expect(matchInventoryCatalogItem("mochila")).toMatchObject({ status: "matched", item: { section: "inventory" } });
  });

  it("resolves unique legacy names but leaves ambiguous names unclassified", () => {
    expect(matchInventoryCatalogItem("Mochila")).toMatchObject({ status: "matched", item: { id: "mochila" } });
    const legacyAdaga = matchInventoryCatalogItem("Adaga");
    expect(legacyAdaga.status).toBe("ambiguous");
    expect(inventorySectionForItem({ itemName: "Adaga", section: "" })).toBe("inventory");
    expect(inventorySectionForItem({ itemName: "Adaga", section: "weapons" })).toBe("weapons");
  });
});
