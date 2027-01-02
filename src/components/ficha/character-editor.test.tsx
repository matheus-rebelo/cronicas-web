// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { emptyCharacterEditorValue } from "@/types/characters";
import { SKILL_CATALOG, TRAINING_ABILITY_CATALOG } from "@/data/rpg-catalogs";

const mocks = vi.hoisted(() => ({
  savePlayerCharacter: vi.fn(),
  saveMasterCharacter: vi.fn(),
  router: { refresh: vi.fn(), replace: vi.fn(), push: vi.fn() },
}));

vi.mock("next/navigation", () => ({ useRouter: () => mocks.router }));
vi.mock("@/app/jogador/personagens/actions", () => ({ savePlayerCharacter: mocks.savePlayerCharacter }));
vi.mock("@/app/mestre/personagens/actions", () => ({
  saveMasterCharacter: mocks.saveMasterCharacter,
  archiveMasterCharacter: vi.fn(),
  restoreMasterCharacter: vi.fn(),
  duplicateMasterCharacter: vi.fn(),
  deleteMasterCharacter: vi.fn(),
}));
vi.mock("@/components/ficha/character-portrait", async () => {
  const React = await import("react");
  const CharacterPortrait = React.forwardRef<HTMLDivElement, Record<string, unknown>>((_props, ref) => React.createElement("div", { ref, "data-testid": "portrait-control" }));
  CharacterPortrait.displayName = "CharacterPortraitTestStub";
  return {
    CharacterPortrait,
  };
});

import { CharacterEditor } from "./character-editor";

const characterId = "33333333-3333-4333-8333-333333333333";

describe("CharacterEditor player interaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.savePlayerCharacter.mockResolvedValue({ ok: true, id: characterId });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function renderPlayer() {
    const initial = { ...emptyCharacterEditorValue, id: characterId };
    return render(<CharacterEditor initial={initial} mode="jogador" />);
  }

  it("renders player fields as interactive while keeping lifecycle controls and GM notes unavailable", () => {
    renderPlayer();
    expect((screen.getByLabelText("Nome") as HTMLInputElement).readOnly).toBe(false);
    expect((screen.getByLabelText("Idade") as HTMLInputElement).readOnly).toBe(false);
    expect((screen.getByLabelText("Tipo") as HTMLInputElement).readOnly).toBe(true);
    expect((screen.getByLabelText("Estado") as HTMLInputElement).readOnly).toBe(true);
    expect((screen.getByLabelText("Aparência") as HTMLTextAreaElement).readOnly).toBe(false);
    expect((screen.getByLabelText("PV máximo (manual)") as HTMLInputElement).readOnly).toBe(false);
    expect((screen.getByLabelText("Moral") as HTMLInputElement).readOnly).toBe(false);
    expect(document.querySelector<HTMLTextAreaElement>("#resource-modifiers")?.readOnly).toBe(false);
    for (const id of ["ethnic-choices", "level", "profile-ability", "natural-defense", "displacement", "action-dice"]) {
      expect(document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)?.readOnly).toBe(false);
    }
    expect((screen.getByLabelText("Conhece a Língua Imperial") as HTMLInputElement).disabled).toBe(false);
    expect(screen.queryByText("Anotações privadas do mestre")).toBeNull();
    expect(screen.queryByText("Duplicar sem vínculo")).toBeNull();
    expect(within(screen.getByRole("group", { name: "Dado de Físico" })).getByRole("button", { name: /^d12/ }).hasAttribute("disabled")).toBe(false);
  });

  it("updates controlled state through text, dice, catalogs, training, inventory, conditions, and saves it", async () => {
    const user = userEvent.setup();
    renderPlayer();

    await user.clear(screen.getByLabelText("Nome"));
    await user.type(screen.getByLabelText("Nome"), "Nome do Jogador");
    await user.clear(screen.getByLabelText("Idade"));
    await user.type(screen.getByLabelText("Idade"), "28");
    await user.click(within(screen.getByRole("group", { name: "Dado de Físico" })).getByRole("button", { name: /^d12/ }));
    fireEvent.change(screen.getByLabelText("Etnia"), { target: { value: "Etnia manual" } });
    fireEvent.change(screen.getByLabelText("Origem"), { target: { value: "Origem manual" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("#ethnic-talent")!, { target: { value: "Talento manual" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("#profile")!, { target: { value: "Perfil manual" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("#profile-ability")!, { target: { value: "Habilidade manual" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("#natural-defense")!, { target: { value: "7" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("#displacement")!, { target: { value: "12" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("#action-dice")!, { target: { value: "4" } });
    await user.click(screen.getByLabelText("Conhece a Língua Imperial"));
    fireEvent.change(document.querySelector<HTMLInputElement | HTMLSelectElement>("#native-dialect, #native-dialect-catalog")!, { target: { value: "caenori" } });
    await user.clear(screen.getByLabelText("Aparência"));
    await user.type(screen.getByLabelText("Aparência"), "Descrição editada");
    await user.clear(screen.getByLabelText("PV atual"));
    await user.type(screen.getByLabelText("PV atual"), "0");
    await user.clear(screen.getByLabelText("PV máximo (manual)"));
    await user.type(screen.getByLabelText("PV máximo (manual)"), "50");
    fireEvent.change(screen.getByLabelText("PE atual"), { target: { value: "4" } });
    fireEvent.change(screen.getByLabelText("PE máximo (manual)"), { target: { value: "12" } });
    fireEvent.change(screen.getByLabelText("PM atual"), { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText("PM máximo (manual)"), { target: { value: "8" } });
    fireEvent.change(screen.getByLabelText("Moral"), { target: { value: "3" } });
    fireEvent.change(document.querySelector<HTMLTextAreaElement>("#resource-modifiers")!, { target: { value: "Bônus anotado" } });
    await user.click(screen.getByRole("button", { name: "Adicionar habilidade de treinamento" }));
    fireEvent.change(screen.getAllByLabelText("Habilidade")[0], { target: { value: TRAINING_ABILITY_CATALOG[0].name } });
    await user.click(screen.getAllByRole("button", { name: "Adicionar perícia" })[0]);
    fireEvent.change(screen.getAllByLabelText("Perícia")[0], { target: { value: "Perícia manual" } });

    await user.click(screen.getByRole("button", { name: "Adicionar item ao inventário" }));
    await user.click(screen.getByRole("button", { name: "Adicionar item personalizado" }));
    await user.type(screen.getByLabelText("Nome (manual)"), "Corda");
    await user.type(screen.getByLabelText("Quantidade"), "2");

    await user.click(screen.getByRole("button", { name: "Adicionar condição" }));
    const intensity = document.querySelector<HTMLInputElement>("#condition-intensity-0");
    const conditionDetails = document.querySelector<HTMLInputElement>("#condition-details-0");
    expect(intensity).not.toBeNull();
    expect(conditionDetails).not.toBeNull();
    await user.type(intensity!, "2");
    await user.type(conditionDetails!, "condição editada");

    expect(screen.getByText("Há alterações não salvas.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => expect(mocks.savePlayerCharacter).toHaveBeenCalledOnce());
    expect(mocks.savePlayerCharacter).toHaveBeenCalledWith(expect.objectContaining({
      id: characterId,
      data: expect.objectContaining({
        name: "Nome do Jogador",
        age: "28",
        mechanics: expect.objectContaining({
          attributes: expect.objectContaining({ fisico: "d12" }),
          ethnicity: "Etnia manual",
          ethnicTalent: "Talento manual",
          origin: "Origem manual",
          profile: "Perfil manual",
          profileAbility: "Habilidade manual",
          derived: expect.objectContaining({ naturalDefense: "7", displacement: "12", actionDice: "4" }),
          languages: expect.objectContaining({ imperialKnown: true, nativeDialect: "caenori" }),
          trainingAbilities: expect.arrayContaining([expect.objectContaining({ name: TRAINING_ABILITY_CATALOG[0].id })]),
          originSkills: expect.arrayContaining([expect.objectContaining({ name: "Perícia manual" })]),
        }),
        playerData: expect.objectContaining({
          appearance: "Descrição editada",
          resources: expect.objectContaining({ pv: "0", pvMax: "50", pe: "4", peMax: "12", pm: "0", pmMax: "8", moral: "3", modifiers: "Bônus anotado" }),
        }),
        items: expect.arrayContaining([expect.objectContaining({ itemName: "Corda", quantity: "2" })]),
        conditions: expect.arrayContaining([expect.objectContaining({ intensity: "2", details: "condição editada" })]),
      }),
    }));
    await waitFor(() => expect(screen.getByText("Alterações salvas.")).toBeTruthy());
    expect(mocks.router.refresh).toHaveBeenCalled();
  }, 20_000);

  it("keeps local edits after a server-side concurrent-save conflict", async () => {
    const user = userEvent.setup();
    mocks.savePlayerCharacter.mockResolvedValueOnce({
      ok: false,
      conflict: true,
      error: "Outra sessão alterou esta ficha. Suas alterações locais foram mantidas; recarregue a versão atual antes de editar novamente.",
    });
    renderPlayer();
    await user.clear(screen.getByLabelText("Nome"));
    await user.type(screen.getByLabelText("Nome"), "Minha edição local");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect((await screen.findByRole("alert")).textContent).toContain("Outra sessão alterou esta ficha");
    expect((screen.getByLabelText("Nome") as HTMLInputElement).value).toBe("Minha edição local");
    expect(screen.getByRole("button", { name: "Descartar alterações locais e recarregar" })).toBeTruthy();
  });

  it("keeps an unsaved edit when navigation is canceled", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderPlayer();
    const name = screen.getByLabelText("Nome");
    await user.type(name, "Edição local mantida");
    await waitFor(() => expect(screen.getByText("Há alterações não salvas.")).toBeTruthy());
    const link = document.createElement("a");
    link.href = "/mestre";
    link.textContent = "Navegar para outro painel";
    document.body.appendChild(link);

    await user.click(link);

    expect(confirm).toHaveBeenCalledOnce();
    expect((name as HTMLInputElement).value).toBe("Edição local mantida");
    expect(window.location.pathname).not.toBe("/mestre");
    link.remove();
  });

  it("does not navigate back when a successful new-character save clears the unsaved-change guard", async () => {
    const user = userEvent.setup();
    const historyBack = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    mocks.saveMasterCharacter.mockResolvedValueOnce({ ok: true, id: characterId, version: 1 });
    render(<CharacterEditor initial={{ ...emptyCharacterEditorValue, id: null }} mode="mestre" />);
    await user.type(screen.getByLabelText("Nome"), "Ficha criada no teste");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => expect(mocks.saveMasterCharacter).toHaveBeenCalledOnce());
    await waitFor(() => expect(mocks.router.replace).toHaveBeenCalledWith(`/mestre/personagens/${characterId}`));
    await waitFor(() => expect(screen.getByText("Alterações salvas.")).toBeTruthy());
    expect(historyBack).not.toHaveBeenCalled();
  });

  it("resets editor state when the same route instance receives a different character", async () => {
    const user = userEvent.setup();
    const { rerender } = renderPlayer();
    await user.clear(screen.getByLabelText("Nome"));
    await user.type(screen.getByLabelText("Nome"), "Alteração ainda não salva");
    expect(screen.getByText("Há alterações não salvas.")).toBeTruthy();

    const nextId = "44444444-4444-4444-8444-444444444444";
    rerender(<CharacterEditor initial={{ ...emptyCharacterEditorValue, id: nextId, name: "Outro personagem" }} mode="jogador" />);
    await waitFor(() => expect((screen.getByLabelText("Nome") as HTMLInputElement).value).toBe("Outro personagem"));
    expect(screen.queryByText("Há alterações não salvas.")).toBeNull();
  });

  it("keeps the contextual learning-skill exclusion limited to origin skills", async () => {
    const user = userEvent.setup();
    const initial = {
      ...emptyCharacterEditorValue,
      id: characterId,
      mechanics: {
        ...emptyCharacterEditorValue.mechanics,
        originSkills: [{ name: "etiqueta", die: "d8" }],
      },
    };
    render(<CharacterEditor initial={initial} mode="jogador" />);
    await user.click(screen.getAllByRole("button", { name: "Adicionar perícia" })[1]);
    const learningField = document.getElementById("Distribuição de aprendizado-0-name");
    expect(learningField).not.toBeNull();
    await user.click(learningField!);
    const listbox = screen.getByRole("listbox", { name: /Perícia — \d+ opções do catálogo/ });
    expect(within(listbox).getAllByRole("option")).toHaveLength(SKILL_CATALOG.length - 1);
    expect(within(listbox).queryByRole("option", { name: "Etiqueta" })).toBeNull();
    expect(within(listbox).getByRole("option", { name: /^Natureza/ })).toBeTruthy();
  });
});
