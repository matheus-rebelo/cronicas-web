"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from "react";
import { checkCharacterPortraitAccess, saveCharacterPortrait } from "@/app/personagens/actions";
import { createClient } from "@/lib/supabase/client";
import { processPortraitImage, type ProcessedPortraitImage } from "@/lib/validation/process-portrait";
import { fetchExternalPortraitFile, readClipboardPortraitSource, readPortraitTransferSource } from "@/lib/validation/portrait-source";
import { SectionCard } from "@/components/ui/section-card";

const BUCKET = "character-portraits";
export type CharacterPortraitHandle = { uploadStaged: (characterId: string) => Promise<boolean> };
type CharacterPortraitProps = {
  characterId: string | null;
  path: string | null;
  signedUrl: string | null;
  characterName: string;
  ethnicity: string;
  realmOfFormation: string;
  level: string;
  onStagedFileChange?: (staged: boolean) => void;
  onUploadSettled?: (characterId: string, success: boolean) => void;
};

export const CharacterPortrait = forwardRef<CharacterPortraitHandle, CharacterPortraitProps>(function CharacterPortrait({
  characterId,
  path,
  signedUrl,
  characterName,
  ethnicity,
  realmOfFormation,
  level,
  onStagedFileChange,
  onUploadSettled,
}, ref) {
  const [currentPath, setCurrentPath] = useState(path);
  const [currentUrl, setCurrentUrl] = useState(signedUrl);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [stagedImage, setStagedImage] = useState<ProcessedPortraitImage | null>(null);
  const [pending, setPending] = useState(false);
  const [activity, setActivity] = useState<"processing" | "uploading" | "removing" | "fetching" | "clipboard" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [externalUrl, setExternalUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const portraitButtonRef = useRef<HTMLButtonElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);

  const showFeedback = useCallback((message: string | null, isError = false) => {
    setFeedback(message);
    setFeedbackIsError(isError);
  }, []);

  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const uploadProcessedImage = useCallback(async (image: ProcessedPortraitImage, targetCharacterId: string): Promise<boolean> => {
    setActivity("uploading");
    showFeedback("Enviando o retrato otimizado ao armazenamento privado…");
    let success = false;
    try {
      const access = await checkCharacterPortraitAccess(targetCharacterId);
      if (!access.ok) {
        showFeedback(access.error, true);
        return false;
      }

      const supabase = createClient();
      const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
      if (claimsError || claimsData?.claims?.sub !== access.profileId) {
        showFeedback("Não foi possível confirmar seu acesso. Atualize a página e tente novamente.", true);
        return false;
      }

      const objectPath = `${targetCharacterId}/portrait`;
      const hadPreviousObject = currentPath === objectPath;
      // A imagem original já foi processada no navegador. Somente o arquivo otimizado
      // vai diretamente ao Storage; a Server Action seguinte recebe apenas o path.
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(objectPath, image.file, {
        upsert: true,
        contentType: image.contentType,
        cacheControl: "3600",
      });
      if (uploadError) {
        if (process.env.NODE_ENV === "development") {
          console.error("Supabase portrait upload failed", {
            name: uploadError.name,
            statusCode: uploadError.statusCode,
            message: uploadError.message,
            bucket: BUCKET,
            objectPath,
            contentType: image.contentType,
          });
        }
        showFeedback("Não foi possível enviar o retrato. Confira sua conexão e tente novamente.", true);
        return false;
      }

      const saved = await saveCharacterPortrait({ id: targetCharacterId, path: objectPath });
      if (!saved.ok) {
        if (!hadPreviousObject) await supabase.storage.from(BUCKET).remove([objectPath]);
        showFeedback(saved.error, true);
        return false;
      }

      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(URL.createObjectURL(image.file));
      setCurrentPath(objectPath);
      setStagedImage(null);
      onStagedFileChange?.(false);
      showFeedback("Retrato salvo.");
      success = true;
      return true;
    } catch {
      showFeedback("Não foi possível enviar o retrato. Tente novamente.", true);
      return false;
    } finally {
      onUploadSettled?.(targetCharacterId, success);
    }
  }, [currentPath, localPreview, onStagedFileChange, onUploadSettled, showFeedback]);

  async function processAndUpload(file: File, targetCharacterId: string) {
    setPending(true);
    setActivity("processing");
    showFeedback("Processando e otimizando a imagem no navegador…");
    try {
      const processed = await processPortraitImage(file);
      if (!processed.ok) {
        showFeedback(processed.error, true);
        return false;
      }
      return await uploadProcessedImage(processed.image, targetCharacterId);
    } catch {
      showFeedback("Falha ao processar a imagem no navegador. Tente outro arquivo ou formato.", true);
      return false;
    } finally {
      setPending(false);
      setActivity(null);
    }
  }

  useImperativeHandle(ref, () => ({
    uploadStaged: async (targetCharacterId) => {
      if (!stagedImage) return false;
      setPending(true);
      try {
        return await uploadProcessedImage(stagedImage, targetCharacterId);
      } finally {
        setPending(false);
        setActivity(null);
      }
    },
  }), [stagedImage, uploadProcessedImage]);

  async function selectFile(file: File | undefined) {
    if (!file) return;
    if (characterId) {
      await processAndUpload(file, characterId);
      return;
    }

    const hadStagedImage = stagedImage !== null;
    onStagedFileChange?.(true);
    setPending(true);
    setActivity("processing");
    showFeedback("Processando e otimizando a imagem no navegador…");
    try {
      const processed = await processPortraitImage(file);
      if (!processed.ok) {
        onStagedFileChange?.(hadStagedImage);
        showFeedback(processed.error, true);
        return;
      }

      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(URL.createObjectURL(processed.image.file));
      setStagedImage(processed.image);
      onStagedFileChange?.(true);
      showFeedback(`Retrato processado e pronto para envio (${(processed.image.file.size / (1024 * 1024)).toFixed(2)} MB). Será enviado ao salvar a ficha.`);
    } catch {
      onStagedFileChange?.(hadStagedImage);
      showFeedback("Falha ao processar a imagem no navegador. Tente outro arquivo ou formato.", true);
    } finally {
      setPending(false);
      setActivity(null);
    }
  }

  function handlePortraitDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(true);
  }

  function handlePortraitDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handlePortraitDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setDragActive(false);
  }

  async function handlePortraitDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    if (pending) return;

    const source = readPortraitTransferSource(event.dataTransfer);
    if (!source) {
      showFeedback("Solte um arquivo de imagem ou uma imagem copiada de outra aba.", true);
      return;
    }
    if (source.kind === "file") {
      await selectFile(source.file);
      return;
    }
    await selectExternalImage(source.url);
  }

  function handlePortraitPaste(event: ClipboardEvent<HTMLDivElement>) {
    const target = event.target;
    if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable='true']")) return;
    const source = readPortraitTransferSource(event.clipboardData);
    if (!source || pending) return;
    event.preventDefault();
    if (source.kind === "file") void selectFile(source.file);
    else void selectExternalImage(source.url);
  }

  function handlePortraitKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || pending) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInputRef.current?.click();
    }
  }

  async function selectExternalImage(url: string) {
    if (pending) return;
    setPending(true);
    setActivity("fetching");
    showFeedback("Carregando imagem externa diretamente no navegador…");
    try {
      const result = await fetchExternalPortraitFile(url);
      if (!result.ok) {
        showFeedback(result.error, true);
        return;
      }
      setExternalUrl("");
      await selectFile(result.file);
    } catch {
      showFeedback("Não foi possível carregar esta imagem externa por CORS ou indisponibilidade da origem. Tente Copiar imagem e depois colá-la.", true);
    } finally {
      setPending(false);
      setActivity(null);
    }
  }

  async function loadClipboardImage() {
    if (pending) return;
    if (!navigator.clipboard?.read) {
      showFeedback("Este navegador não permite ler imagens da área de transferência. Copie a imagem e use Ctrl+V/Cmd+V sobre a área do retrato.", true);
      return;
    }
    setPending(true);
    setActivity("clipboard");
    showFeedback("Lendo a imagem da área de transferência…");
    let source: ReturnType<typeof readPortraitTransferSource> = null;
    let failed = false;
    try {
      source = await readClipboardPortraitSource(await navigator.clipboard.read());
    } catch (error) {
      failed = true;
      const tooLarge = error instanceof Error && error.message.includes("20 MB");
      showFeedback(tooLarge
        ? "A imagem da área de transferência excede 20 MB. Copie uma imagem menor."
        : "Não foi possível acessar a área de transferência. Copie a imagem novamente e tente colar.", true);
    } finally {
      setPending(false);
      setActivity(null);
    }
    if (!source) {
      if (!failed) showFeedback("A área de transferência não contém uma imagem JPEG, PNG ou WebP.", true);
      return;
    }
    if (source.kind === "file") await selectFile(source.file);
    else await selectExternalImage(source.url);
  }

  async function loadExternalUrl() {
    const value = externalUrl.trim();
    if (!value) {
      showFeedback("Informe uma URL direta para a imagem.", true);
      return;
    }
    await selectExternalImage(value);
  }

  async function remove() {
    if (!currentPath) {
      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
      setStagedImage(null);
      onStagedFileChange?.(false);
      showFeedback("Seleção de retrato removida.");
      return;
    }
    if (!characterId || !window.confirm("Remover o retrato desta ficha?")) return;
    setPending(true);
    setActivity("removing");
    showFeedback(null);
    try {
      const supabase = createClient();
      const { error: storageError } = await supabase.storage.from(BUCKET).remove([currentPath]);
      if (storageError) {
        showFeedback("Não foi possível remover o arquivo de retrato.", true);
        return;
      }

      const saved = await saveCharacterPortrait({ id: characterId, path: null });
      if (!saved.ok) {
        showFeedback("O arquivo foi removido, mas a referência da ficha não foi atualizada. Recarregue e tente remover novamente.", true);
        return;
      }
      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
      setStagedImage(null);
      setCurrentPath(null);
      setCurrentUrl(null);
      onStagedFileChange?.(false);
      showFeedback("Retrato removido.");
    } catch {
      showFeedback("Não foi possível remover o retrato.", true);
    } finally {
      setPending(false);
      setActivity(null);
    }
  }

  const displayedUrl = localPreview ?? currentUrl;
  const displayName = characterName.trim() || "Personagem sem nome";
  const summary = [
    ethnicity.trim() ? { label: "Etnia", value: ethnicity } : null,
    realmOfFormation.trim() ? { label: "Reino de formação", value: realmOfFormation } : null,
    level.trim() ? { label: "Nível", value: level } : null,
  ].filter((item) => item !== null);

  useEffect(() => {
    if (!lightboxOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : portraitButtonRef.current;
    lightboxCloseRef.current?.focus();
    return () => previousFocus?.focus();
  }, [lightboxOpen]);

  return (
    <SectionCard title="Apresentação do personagem">
      <div className="grid items-center gap-5 sm:gap-7 lg:grid-cols-[minmax(15rem,22rem)_minmax(0,1fr)]">
        <div
          role="region"
          aria-label="Área do retrato. Você pode selecionar, arrastar ou colar uma imagem."
          tabIndex={0}
          onKeyDown={handlePortraitKeyDown}
          onDragEnter={handlePortraitDragEnter}
          onDragOver={handlePortraitDragOver}
          onDragLeave={handlePortraitDragLeave}
          onDrop={(event) => { void handlePortraitDrop(event); }}
          onPaste={handlePortraitPaste}
          className={`relative mx-auto w-full max-w-[22rem] rounded-xl outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${dragActive ? "ring-2 ring-[var(--accent)] shadow-[0_0_0_4px_rgb(210_170_90_/_0.18)]" : ""}`}
        >
          {displayedUrl ? (
            <button ref={portraitButtonRef} type="button" onClick={() => setLightboxOpen(true)} aria-label="Ampliar retrato do personagem" className="block w-full overflow-hidden rounded-xl border border-[var(--border)] bg-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
              {/* Supabase signed URLs are short-lived and vary by project; Storage still checks the session. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={displayedUrl} alt={`Retrato de ${displayName}`} className="aspect-[3/4] h-auto max-h-[34rem] w-full object-contain" />
            </button>
          ) : (
            <div className="grid aspect-[3/4] w-full place-items-center rounded-xl border border-dashed border-[var(--border)] bg-black/20 px-5 text-center">
              <div>
                <svg aria-hidden="true" viewBox="0 0 64 64" className="mx-auto h-16 w-16 text-[var(--muted)]" fill="none">
                  <circle cx="32" cy="22" r="11" stroke="currentColor" strokeWidth="2" />
                  <path d="M11 57c2-12 10-18 21-18s19 6 21 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="mt-3 font-[var(--font-cinzel)] text-lg text-[var(--muted)]">Sem retrato</p>
                <p className="mt-1 text-xs text-[var(--muted)]">O retrato é opcional.</p>
              </div>
            </div>
          )}
          {dragActive ? <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-xl border border-[var(--accent)] bg-black/65 p-4 text-center text-sm font-medium text-white">Solte a imagem para usar como retrato</div> : null}
        </div>

        <div className="min-w-0 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">Ficha de personagem</p>
            <h3 className="mt-1 break-words font-[var(--font-cinzel)] text-2xl font-semibold sm:text-3xl">{displayName}</h3>
          </div>
          {summary.length > 0 ? <dl className="flex flex-wrap gap-2 text-xs sm:text-sm">
            {summary.map((item) => item ? <div key={item.label} className="rounded-md border border-[var(--border)] px-3 py-2"><dt className="text-[var(--muted)]">{item.label}</dt><dd className="mt-0.5 font-medium tabular-nums">{item.value}</dd></div> : null)}
          </dl> : null}

          <div className="flex flex-wrap items-center gap-2">
            <label className={`inline-flex min-h-11 cursor-pointer items-center rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--accent)] ${pending ? "cursor-not-allowed opacity-50" : ""}`}>
              {activity === "processing" ? "Processando…" : activity === "uploading" ? "Enviando…" : activity === "removing" ? "Removendo…" : stagedImage && !characterId ? "Retrato selecionado" : currentPath ? "Substituir retrato" : "Adicionar retrato"}
              <input
                type="file"
                ref={fileInputRef}
                accept="image/jpeg,image/png,image/webp"
                disabled={pending}
                className="sr-only"
                onChange={(event) => {
                  void selectFile(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            {currentPath || stagedImage || localPreview ? <button type="button" disabled={pending} onClick={() => void remove()} className="min-h-11 rounded-md px-3 py-2 text-sm text-red-300 hover:bg-red-950/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-50">Remover</button> : null}
            <span className="text-xs text-[var(--muted)]">JPEG, PNG ou WebP · seleção até 20 MB · envio otimizado até 5 MB</span>
          </div>
          <p className="text-xs text-[var(--muted)]">Selecione, arraste uma imagem para a moldura ou cole-a com Ctrl+V/Cmd+V quando a área do retrato estiver focada.</p>
          <details className="rounded-md border border-[var(--border)] px-3 py-2">
            <summary className="cursor-pointer text-xs text-[var(--muted)] hover:text-[var(--accent)]">Usar URL direta ou área de transferência</summary>
            <div className="mt-3 space-y-3">
              <label className="block text-xs text-[var(--muted)]" htmlFor="portrait-external-url">URL direta da imagem (HTTP ou HTTPS)
                <input
                  id="portrait-external-url"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://exemplo.com/imagem.png"
                  value={externalUrl}
                  disabled={pending}
                  onChange={(event) => setExternalUrl(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void loadExternalUrl();
                    }
                  }}
                  className="mt-1 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-base md:text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-50"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={pending} onClick={() => void loadExternalUrl()} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Carregar URL</button>
                <button type="button" disabled={pending} onClick={() => void loadClipboardImage()} className="min-h-11 rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Colar imagem da área de transferência</button>
              </div>
              <p className="text-xs leading-5 text-[var(--muted)]">A URL é carregada diretamente pelo navegador. Se a origem bloquear CORS, use “Copiar imagem” no site e depois cole-a na área do retrato.</p>
            </div>
          </details>
          {!characterId && !stagedImage ? <p className="text-xs text-[var(--muted)]">Você pode selecionar agora; o processamento é local e o envio ocorre depois que a ficha for salva.</p> : null}
          {stagedImage && !characterId ? <p className="text-xs text-[var(--muted)]">A imagem foi processada localmente e será enviada ao salvar a ficha.</p> : null}
          {feedback ? <p role={feedbackIsError ? "alert" : "status"} className={`text-xs ${feedbackIsError ? "text-red-300" : "text-emerald-200"}`}>{feedback}</p> : null}
        </div>
      </div>

      {lightboxOpen && displayedUrl ? <div role="dialog" aria-modal="true" aria-label={`Retrato ampliado de ${displayName}`} className="fixed inset-0 z-[60] grid place-items-center bg-black/90 p-4" onClick={(event) => { if (event.target === event.currentTarget) setLightboxOpen(false); }} onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setLightboxOpen(false);
        } else if (event.key === "Tab") {
          event.preventDefault();
          lightboxCloseRef.current?.focus();
        }
      }}>
        <button ref={lightboxCloseRef} type="button" aria-label="Fechar retrato ampliado" onClick={() => setLightboxOpen(false)} className="absolute right-4 top-4 min-h-11 min-w-11 rounded-md border border-white/30 px-3 py-2 text-sm text-white">Fechar</button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={displayedUrl} alt={`Retrato ampliado de ${displayName}`} className="max-h-[90vh] max-h-[90dvh] max-w-[95vw] object-contain" />
      </div> : null}
    </SectionCard>
  );
});
