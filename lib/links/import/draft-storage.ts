import type { ImportDraft } from "@/lib/links/import/types";

export const IMPORT_DRAFT_KEY = "qr-links-import-draft";
const CHANGE_EVENT = "qr-links-import-draft-change";

function storage(): Storage | null {
  return typeof window === "undefined" ? null : window.sessionStorage;
}

export function saveImportDraft(draft: ImportDraft): void {
  storage()?.setItem(IMPORT_DRAFT_KEY, JSON.stringify(draft));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Texto bruto do rascunho (estável entre leituras, serve de snapshot). */
export function readImportDraftRaw(): string | null {
  return storage()?.getItem(IMPORT_DRAFT_KEY) ?? null;
}

export function parseImportDraft(raw: string | null): ImportDraft | null {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw) as ImportDraft;
    return Array.isArray(draft?.rows) && typeof draft.fileName === "string"
      ? {
          ...draft,
          id: draft.id ?? draft.fileName,
          tagDecisions: draft.tagDecisions ?? {},
        }
      : null;
  } catch {
    return null;
  }
}

export function loadImportDraft(): ImportDraft | null {
  return parseImportDraft(readImportDraftRaw());
}

export function clearImportDraft(): void {
  storage()?.removeItem(IMPORT_DRAFT_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeImportDraft(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
