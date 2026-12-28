"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react";
import { checkCharacterPortraitAccess, saveCharacterPortrait } from "@/app/personagens/actions";
import { createClient } from "@/lib/supabase/client";
import { detectPortraitMime, validatePortraitUpload } from "@/lib/validation/portrait";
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

async function inspectImage(file: File): Promise<{ contentType: string } | { error: string }> {
  try {
    const signature = detectPortraitMime(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
    if (!signature) return { error: "O conteúdo do arquivo não corresponde a JPEG, PNG ou WebP." };
    if (file.type && file.type !== signature) return { error: "O tipo declarado pelo arquivo não corresponde ao seu conteúdo." };
    const validationError = validatePortraitUpload(signature, file.size);
    if (validationError) return { error: validationError };
    return { contentType: signature };
  } catch {
    return { error: "Não foi possível ler a imagem selecionada. Tente outro arquivo." };
  }
}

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
  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const showFeedback = useCallback((message: string | null, isError = false) => {
    setFeedback(message);
    setFeedbackIsError(isError);
  }, []);

  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const upload = useCallback(async (file: File, targetCharacterId: string): Promise<boolean> => {
    setPending(true);
    showFeedback(null);
    let success = false;
    try {
      const inspected = await inspectImage(file);
      if ("error" in inspected) {
        showFeedback(inspected.error, true);
        return false;
      }
      setStagedFile(null);
      onStagedFileChange?.(false);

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
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(objectPath, file, {
        upsert: true,
        contentType: inspected.contentType,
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
            contentType: inspected.contentType,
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
      setLocalPreview(URL.createObjectURL(file));
      setCurrentPath(objectPath);
      setStagedFile(null);
      showFeedback("Retrato salvo.");
      success = true;
      return true;
    } catch {
      showFeedback("Não foi possível enviar o retrato. Tente novamente.", true);
      return false;
    } finally {
      setPending(false);
      onUploadSettled?.(targetCharacterId, success);
    }
  }, [currentPath, localPreview, onStagedFileChange, onUploadSettled, showFeedback]);

  useImperativeHandle(ref, () => ({
    uploadStaged: async (targetCharacterId) => stagedFile ? upload(stagedFile, targetCharacterId) : false,
  }), [stagedFile, upload]);

  async function selectFile(file: File | undefined) {
    if (!file) return;
    if (characterId) {
      await upload(file, characterId);
      return;
    }

    const hadStagedFile = stagedFile !== null;
    onStagedFileChange?.(true);
    setPending(true);
    showFeedback(null);
    const inspected = await inspectImage(file);
    setPending(false);
    if ("error" in inspected) {
      onStagedFileChange?.(hadStagedFile);
      showFeedback(inspected.error, true);
      return;
    }

    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(URL.createObjectURL(file));
    setStagedFile(file);
    showFeedback("Retrato selecionado. Será enviado ao salvar a ficha.");
  }

  async function remove() {
    if (!currentPath) {
      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
      setStagedFile(null);
      onStagedFileChange?.(false);
      showFeedback("Seleção de retrato removida.");
      return;
    }
    if (!characterId || !window.confirm("Remover o retrato desta ficha?")) return;
    setPending(true);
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
      setStagedFile(null);
      setCurrentPath(null);
      setCurrentUrl(null);
      onStagedFileChange?.(false);
      showFeedback("Retrato removido.");
    } catch {
      showFeedback("Não foi possível remover o retrato.", true);
    } finally {
      setPending(false);
    }
  }

  const displayedUrl = localPreview ?? currentUrl;
  const displayName = characterName.trim() || "Personagem sem nome";
  const summary = [
    ethnicity.trim() ? { label: "Etnia", value: ethnicity } : null,
    realmOfFormation.trim() ? { label: "Reino de formação", value: realmOfFormation } : null,
    level.trim() ? { label: "Nível", value: level } : null,
  ].filter((item) => item !== null);

  return (
    <SectionCard title="Apresentação do personagem">
      <div className="grid items-center gap-5 sm:gap-7 lg:grid-cols-[minmax(15rem,22rem)_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[22rem]">
          {displayedUrl ? (
            <button type="button" onClick={() => setLightboxOpen(true)} aria-label="Ampliar retrato do personagem" className="block w-full overflow-hidden rounded-xl border border-[var(--border)] bg-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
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
              {pending ? "Enviando…" : stagedFile && !characterId ? "Retrato selecionado" : currentPath ? "Substituir retrato" : "Adicionar retrato"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={pending}
                className="sr-only"
                onChange={(event) => {
                  void selectFile(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            {currentPath || stagedFile || localPreview ? <button type="button" disabled={pending} onClick={() => void remove()} className="min-h-11 rounded-md px-3 py-2 text-sm text-red-300 hover:bg-red-950/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-50">Remover</button> : null}
            <span className="text-xs text-[var(--muted)]">JPEG, PNG ou WebP · até 5 MB</span>
          </div>
          {!characterId && !stagedFile ? <p className="text-xs text-[var(--muted)]">Você pode selecionar agora; o envio ocorre depois que a ficha for salva.</p> : null}
          {stagedFile && !characterId ? <p className="text-xs text-[var(--muted)]">A imagem está selecionada localmente e será enviada ao salvar a ficha.</p> : null}
          {feedback ? <p role={feedbackIsError ? "alert" : "status"} className={`text-xs ${feedbackIsError ? "text-red-300" : "text-emerald-200"}`}>{feedback}</p> : null}
        </div>
      </div>

      {lightboxOpen && displayedUrl ? <div role="dialog" aria-modal="true" aria-label={`Retrato ampliado de ${displayName}`} className="fixed inset-0 z-[60] grid place-items-center bg-black/90 p-4" onClick={() => setLightboxOpen(false)}>
        <button type="button" aria-label="Fechar retrato ampliado" className="absolute right-4 top-4 rounded-md border border-white/30 px-3 py-2 text-sm text-white">Fechar</button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={displayedUrl} alt={`Retrato ampliado de ${displayName}`} className="max-h-[90vh] max-w-[95vw] object-contain" />
      </div> : null}
    </SectionCard>
  );
});
