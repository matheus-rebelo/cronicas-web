"use client";

import { useEffect, useState } from "react";
import { checkCharacterPortraitAccess, saveCharacterPortrait } from "@/app/personagens/actions";
import { createClient } from "@/lib/supabase/client";
import { detectPortraitMime, validatePortraitUpload } from "@/lib/validation/portrait";
import { SectionCard } from "@/components/ui/section-card";

const BUCKET = "character-portraits";
export function CharacterPortrait({ characterId, path, signedUrl }: {
  characterId: string | null;
  path: string | null;
  signedUrl: string | null;
}) {
  const [currentPath, setCurrentPath] = useState(path);
  const [currentUrl, setCurrentUrl] = useState(signedUrl);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  async function upload(file: File | undefined) {
    if (!file || !characterId) return;
    setFeedback(null);
    const access = await checkCharacterPortraitAccess(characterId);
    if (!access.ok) {
      setFeedback(access.error);
      return;
    }

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
      const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
      if (claimsError || claimsData?.claims?.sub !== access.profileId) {
        setFeedback("Sua sessão não está válida no navegador. Entre novamente e tente de novo.");
        return;
      }
    } catch {
      setFeedback("Não foi possível verificar sua sessão. Entre novamente e tente de novo.");
      return;
    }

    const signature = detectPortraitMime(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
    if (!signature) {
      setFeedback("O conteúdo do arquivo não corresponde a JPEG, PNG ou WebP.");
      return;
    }
    if (file.type && file.type !== signature) {
      setFeedback("O tipo declarado pelo arquivo não corresponde ao seu conteúdo.");
      return;
    }
    const validationError = validatePortraitUpload(signature, file.size);
    if (validationError) {
      setFeedback(validationError);
      return;
    }

    setPending(true);
    const objectPath = `${characterId}/portrait`;
    const hadPreviousObject = currentPath === objectPath;
    try {
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(objectPath, file, {
        upsert: true,
        contentType: signature,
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
            contentType: signature,
          });
        }
        setFeedback("Não foi possível enviar a imagem. Confirme sua sessão e o acesso à ficha.");
        return;
      }

      const saved = await saveCharacterPortrait({ id: characterId, path: objectPath });
      if (!saved.ok) {
        // A new character with no prior object would otherwise leave an orphan.
        // Replacements use the same object key and therefore have no old object chain.
        if (!hadPreviousObject) await supabase.storage.from(BUCKET).remove([objectPath]);
        setFeedback(saved.error);
        return;
      }

      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(URL.createObjectURL(file));
      setCurrentPath(objectPath);
      setFeedback("Retrato salvo.");
    } catch {
      setFeedback("Não foi possível enviar o retrato. Tente novamente.");
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!characterId || !currentPath || !window.confirm("Remover o retrato desta ficha?")) return;
    setPending(true);
    setFeedback(null);
    try {
      const supabase = createClient();
      const { error: storageError } = await supabase.storage.from(BUCKET).remove([currentPath]);
      if (storageError) {
        setFeedback("Não foi possível remover o arquivo de retrato.");
        return;
      }

      const saved = await saveCharacterPortrait({ id: characterId, path: null });
      if (!saved.ok) {
        setFeedback("O arquivo foi removido, mas a referência da ficha não foi atualizada. Recarregue e tente remover novamente.");
        return;
      }
      if (localPreview) URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
      setCurrentPath(null);
      setCurrentUrl(null);
      setFeedback("Retrato removido.");
    } catch {
      setFeedback("Não foi possível remover o retrato.");
    } finally {
      setPending(false);
    }
  }

  const displayedUrl = localPreview ?? currentUrl;

  return (
    <SectionCard title="Retrato">
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-lg border border-[var(--border)] bg-black/20 text-xs text-[var(--muted)]">
          {displayedUrl ? (
            // Supabase signed URLs are short-lived and vary by project; the Storage policy checks the session.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={displayedUrl} alt="Retrato do personagem" className="h-full w-full object-cover" />
          ) : <span>Sem retrato</span>}
        </div>
        <div className="space-y-2">
          <label className={`inline-flex cursor-pointer rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] ${pending || !characterId ? "cursor-not-allowed opacity-50" : ""}`}>
            {pending ? "Enviando…" : currentPath ? "Substituir retrato" : "Adicionar retrato"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={pending || !characterId}
              className="sr-only"
              onChange={(event) => {
                void upload(event.currentTarget.files?.[0]);
                event.currentTarget.value = "";
              }}
            />
          </label>
          {currentPath ? <button type="button" disabled={pending} onClick={() => void remove()} className="ml-2 rounded-md px-3 py-2 text-sm text-red-300 hover:bg-red-950/30 disabled:opacity-50">Remover</button> : null}
          <p className="text-xs text-[var(--muted)]">JPEG, PNG ou WebP · até 5 MB · bucket privado.</p>
          {!characterId ? <p className="text-xs text-[var(--muted)]">Salve a ficha antes de adicionar um retrato.</p> : null}
          {feedback ? <p role="status" className="text-xs text-[var(--muted)]">{feedback}</p> : null}
        </div>
      </div>
    </SectionCard>
  );
}
