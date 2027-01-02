// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mocks = vi.hoisted(() => ({
  checkAccess: vi.fn(),
  savePortrait: vi.fn(),
  claims: vi.fn(),
  upload: vi.fn(),
  process: vi.fn(),
  transferSource: vi.fn(),
  clipboardReadSource: vi.fn(),
  externalFile: vi.fn(),
}));

vi.mock("@/app/personagens/actions", () => ({
  checkCharacterPortraitAccess: mocks.checkAccess,
  saveCharacterPortrait: mocks.savePortrait,
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: { getClaims: mocks.claims },
    storage: { from: () => ({ upload: mocks.upload, remove: vi.fn() }) },
  }),
}));
vi.mock("@/lib/validation/process-portrait", () => ({ processPortraitImage: mocks.process }));
vi.mock("@/lib/validation/portrait-source", () => ({
  fetchExternalPortraitFile: mocks.externalFile,
  readClipboardPortraitSource: mocks.clipboardReadSource,
  readPortraitTransferSource: mocks.transferSource,
}));

import { CharacterPortrait } from "./character-portrait";
import type { PortraitProcessingResult } from "@/lib/validation/process-portrait";

const playerId = "22222222-2222-4222-8222-222222222222";
const characterId = "33333333-3333-4333-8333-333333333333";
const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");

describe("player portrait editing interaction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.checkAccess.mockResolvedValue({ ok: true, profileId: playerId });
    mocks.claims.mockResolvedValue({ data: { claims: { sub: playerId } }, error: null });
    mocks.upload.mockResolvedValue({ error: null });
    mocks.transferSource.mockReturnValue(null);
    mocks.clipboardReadSource.mockResolvedValue(null);
    mocks.externalFile.mockResolvedValue({ ok: true, file: new File(["external"], "external.png", { type: "image/png" }) });
    mocks.process.mockResolvedValue({
      ok: true,
      image: {
        file: new File([new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])], "retrato.webp", { type: "image/webp" }),
        contentType: "image/webp",
        width: 1,
        height: 1,
        originalSize: 10 * 1024 * 1024,
      },
    });
    mocks.transferSource.mockReturnValue(null);
    mocks.savePortrait.mockResolvedValue({ ok: true, id: characterId });
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn(() => "blob:test-portrait"),
      revokeObjectURL: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    if (originalClipboardDescriptor) Object.defineProperty(navigator, "clipboard", originalClipboardDescriptor);
    else Reflect.deleteProperty(navigator, "clipboard");
  });

  it("uploads and saves a selected portrait through the authenticated player actions", async () => {
    const user = userEvent.setup();
    render(<CharacterPortrait
      characterId={characterId}
      path={null}
      signedUrl={null}
      characterName="PJ vinculado"
      ethnicity="Etnias"
      realmOfFormation="Reino manual"
      level="1"
    />);

    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "retrato.png", { type: "image/png" });
    await user.upload(input!, png);

    await waitFor(() => expect(mocks.savePortrait).toHaveBeenCalledWith({ id: characterId, path: `${characterId}/portrait` }));
    expect(mocks.upload).toHaveBeenCalledOnce();
    expect(mocks.process).toHaveBeenCalledWith(png);
    expect(mocks.upload).toHaveBeenCalledWith(`${characterId}/portrait`, expect.objectContaining({ type: "image/webp" }), expect.objectContaining({ contentType: "image/webp" }));
    expect(mocks.checkAccess).toHaveBeenCalledWith(characterId);
    expect(screen.getByRole("status").textContent).toContain("Retrato salvo");
  });

  it("uploads a processed image smaller than 5 MB even when the selected PNG is larger", async () => {
    const user = userEvent.setup();
    render(<CharacterPortrait
      characterId={characterId}
      path={null}
      signedUrl={null}
      characterName="PJ fictício"
      ethnicity=""
      realmOfFormation=""
      level=""
    />);
    const original = new File([new Uint8Array(6 * 1024 * 1024)], "large.png", { type: "image/png" });
    await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, original);

    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    const uploaded = mocks.upload.mock.calls[0][1] as File;
    expect(mocks.process).toHaveBeenCalledWith(original);
    expect(uploaded.type).toBe("image/webp");
    expect(uploaded.size).toBeLessThan(5 * 1024 * 1024);
  });

  it("replaces an existing portrait at its authorized stable object path", async () => {
    const user = userEvent.setup();
    const path = `${characterId}/portrait`;
    render(<CharacterPortrait characterId={characterId} path={path} signedUrl="https://images.example/signed" characterName="PJ" ethnicity="" realmOfFormation="" level="" />);
    await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, new File(["replacement"], "new.png", { type: "image/png" }));

    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    expect(mocks.upload).toHaveBeenCalledWith(path, expect.objectContaining({ type: "image/webp" }), expect.objectContaining({ upsert: true, contentType: "image/webp" }));
    expect(mocks.savePortrait).toHaveBeenCalledWith({ id: characterId, path });
  });

  it("shows a clear processing error and never uploads when the browser processor rejects the image", async () => {
    const user = userEvent.setup();
    mocks.process.mockResolvedValueOnce({ ok: false, error: "A imagem selecionada excede 20 MB. Escolha um arquivo menor." });
    render(<CharacterPortrait
      characterId={characterId}
      path={null}
      signedUrl={null}
      characterName="PJ fictício"
      ethnicity=""
      realmOfFormation=""
      level=""
    />);
    const original = new File([new Uint8Array(21 * 1024 * 1024)], "too-large.png", { type: "image/png" });
    await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, original);

    expect((await screen.findByRole("alert")).textContent).toContain("20 MB");
    expect(mocks.upload).not.toHaveBeenCalled();
    expect(mocks.checkAccess).not.toHaveBeenCalled();
  });

  it("announces browser processing and Storage upload phases", async () => {
    const user = userEvent.setup();
    let finishProcessing: ((value: PortraitProcessingResult) => void) | undefined;
    let finishUpload: ((value: { error: null }) => void) | undefined;
    mocks.process.mockReturnValueOnce(new Promise<PortraitProcessingResult>((resolve) => { finishProcessing = resolve; }));
    mocks.upload.mockReturnValueOnce(new Promise((resolve) => { finishUpload = resolve; }));
    render(<CharacterPortrait
      characterId={characterId}
      path={null}
      signedUrl={null}
      characterName="PJ fictício"
      ethnicity=""
      realmOfFormation=""
      level=""
    />);
    await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, new File(["source"], "source.png", { type: "image/png" }));

    expect(await screen.findByText(/Processando e otimizando/)).toBeTruthy();
    finishProcessing?.({
      ok: true,
      image: {
        file: new File(["processed"], "source.webp", { type: "image/webp" }),
        contentType: "image/webp",
        width: 1,
        height: 1,
        originalSize: 6,
      },
    });
    expect(await screen.findByText(/Enviando o retrato otimizado/)).toBeTruthy();
    finishUpload?.({ error: null });
    expect(await screen.findByText("Retrato salvo.")).toBeTruthy();
  });

  it("accepts a dragged computer file, highlights the portrait drop area, and uses the common processor", async () => {
    const original = new File(["computer-image"], "computer.png", { type: "image/png" });
    mocks.transferSource.mockReturnValueOnce({ kind: "file", file: original });
    render(<CharacterPortrait characterId={characterId} path={null} signedUrl={null} characterName="PJ" ethnicity="" realmOfFormation="" level="" />);
    const area = screen.getByRole("region", { name: /Área do retrato/i });

    fireEvent.dragEnter(area, { dataTransfer: {} });
    expect(screen.getByText("Solte a imagem para usar como retrato")).toBeTruthy();
    fireEvent.drop(area, { dataTransfer: {} });

    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    expect(mocks.transferSource).toHaveBeenCalledOnce();
    expect(mocks.process).toHaveBeenCalledWith(original);
  });

  it("pastes a clipboard image only over the portrait area, not over the URL input", async () => {
    const original = new File(["clipboard-image"], "pasted.png", { type: "image/png" });
    mocks.transferSource.mockReturnValueOnce({ kind: "file", file: original });
    render(<CharacterPortrait characterId={characterId} path={null} signedUrl={null} characterName="PJ" ethnicity="" realmOfFormation="" level="" />);
    const area = screen.getByRole("region", { name: /Área do retrato/i });
    fireEvent.paste(area, { clipboardData: { items: [], files: [] } });

    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    expect(mocks.process).toHaveBeenCalledWith(original);
    expect(mocks.transferSource).toHaveBeenCalledOnce();

    const user = userEvent.setup();
    mocks.transferSource.mockClear();
    await user.type(screen.getByLabelText(/URL direta da imagem/i), "https://images.example/picture.png");
    fireEvent.paste(screen.getByLabelText(/URL direta da imagem/i), { clipboardData: { items: [], files: [] } });
    expect(mocks.transferSource).not.toHaveBeenCalled();
  });

  it("loads external drop URLs in the browser and routes the resulting File through image processing", async () => {
    const externalFile = new File(["external-image"], "external.png", { type: "image/png" });
    mocks.transferSource.mockReturnValueOnce({ kind: "url", url: "https://images.example/portrait.png" });
    mocks.externalFile.mockResolvedValueOnce({ ok: true, file: externalFile });
    render(<CharacterPortrait characterId={characterId} path={null} signedUrl={null} characterName="PJ" ethnicity="" realmOfFormation="" level="" />);

    fireEvent.drop(screen.getByRole("region", { name: /Área do retrato/i }), { dataTransfer: {} });
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    expect(mocks.externalFile).toHaveBeenCalledWith("https://images.example/portrait.png");
    expect(mocks.process).toHaveBeenCalledWith(externalFile);
  });

  it("loads a direct URL with the action button or Enter without submitting the parent ficha", async () => {
    const user = userEvent.setup();
    render(<CharacterPortrait characterId={characterId} path={null} signedUrl={null} characterName="PJ" ethnicity="" realmOfFormation="" level="" />);
    const input = screen.getByLabelText(/URL direta da imagem/i);
    await user.type(input, "https://images.example/direct.png");
    await user.keyboard("{Enter}");
    await waitFor(() => expect(mocks.externalFile).toHaveBeenCalledWith("https://images.example/direct.png"));
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
  });

  it("allows explicit clipboard read when supported and explains CORS failures for URLs", async () => {
    const user = userEvent.setup();
    const clipboardFile = new File(["clipboard-api-image"], "clipboard.png", { type: "image/png" });
    mocks.clipboardReadSource.mockResolvedValueOnce({ kind: "file", file: clipboardFile });
    const read = vi.fn(async () => [] as ClipboardItem[]);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { read } });
    render(<CharacterPortrait characterId={characterId} path={null} signedUrl={null} characterName="PJ" ethnicity="" realmOfFormation="" level="" />);
    await user.click(screen.getByRole("button", { name: "Colar imagem da área de transferência" }));
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    expect(read).toHaveBeenCalledOnce();
    expect(mocks.process).toHaveBeenCalledWith(clipboardFile);

    mocks.externalFile.mockResolvedValueOnce({ ok: false, error: "Não foi possível carregar esta imagem externa por CORS. Tente Copiar imagem e depois colá-la." });
    await user.type(screen.getByLabelText(/URL direta da imagem/i), "https://blocked.example/image.png");
    await user.click(screen.getByRole("button", { name: "Carregar URL" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Copiar imagem");
  });

  it("closes the portrait lightbox with Escape and restores focus to its trigger", async () => {
    const user = userEvent.setup();
    render(<CharacterPortrait characterId={characterId} path={`${characterId}/portrait`} signedUrl="https://images.example/signed.png" characterName="PJ" ethnicity="" realmOfFormation="" level="" />);
    const trigger = screen.getByRole("button", { name: "Ampliar retrato do personagem" });
    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Retrato ampliado de PJ" })).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Retrato ampliado de PJ" })).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
});
