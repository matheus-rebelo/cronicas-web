// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EquipmentPicker } from "./equipment-picker";
import { INVENTORY_CATALOG } from "@/lib/characters/inventory-catalog";

afterEach(cleanup);

describe("equipment picker modal interactions", () => {
  it("moves focus into the modal, restores focus on close, and closes on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    function Harness() {
      const [open, setOpen] = useState(false);
      return <><button type="button" onClick={() => setOpen(true)}>Abrir modal</button>{open ? <EquipmentPicker section="all" title="Equipamentos" onSelect={vi.fn()} onAddCustom={vi.fn()} onClose={() => { onClose(); setOpen(false); }} /> : null}</>;
    }
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Abrir modal" });
    await user.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "Pesquisar pelo nome" }));
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
  });

  it("filters equipment and exposes scrollable results with touch-sized actions", async () => {
    const user = userEvent.setup();
    render(<EquipmentPicker section="all" title="Equipamentos" onSelect={vi.fn()} onAddCustom={vi.fn()} onClose={vi.fn()} />);
    const search = screen.getByRole("searchbox", { name: "Pesquisar pelo nome" });
    expect(document.activeElement).toBe(search);
    expect(screen.getAllByRole("button", { name: "Selecionar" }).length).toBeGreaterThan(10);
    await user.type(search, INVENTORY_CATALOG[0].name);
    const selected = screen.getAllByRole("button", { name: "Selecionar" })[0];
    expect(selected).toBeDefined();
    expect(selected.className).toContain("min-h-11");
  });
});
