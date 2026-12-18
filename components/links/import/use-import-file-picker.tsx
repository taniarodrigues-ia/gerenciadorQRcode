"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { saveImportDraft } from "@/lib/links/import/draft-storage";
import { recordsToImportRows } from "@/lib/links/import/normalize";
import { readImportFile } from "@/lib/links/import/read-import-file";
import { readPastedText } from "@/lib/links/import/read-pasted-text";
import type { RawImportRecord } from "@/lib/links/import/types";
import { toast } from "@/lib/toast";

export const IMPORT_TEMPLATE_URL = {
  csv: "/api/links/import/template?formato=csv",
  xlsx: "/api/links/import/template?formato=xlsx",
} as const;

/** Seletor de arquivo da importação: lê, salva o rascunho e abre a prévia. */
export function useImportFilePicker() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);

  function openPreview(fileName: string, records: RawImportRecord[]) {
    saveImportDraft({
      id: crypto.randomUUID(),
      fileName,
      rows: recordsToImportRows(records),
      tagDecisions: {},
    });
    router.push("/links/importar");
  }

  /** Lê o texto colado; devolve a mensagem de erro ou abre a prévia. */
  function importPastedText(text: string): string | null {
    const result = readPastedText(text);
    if (!result.ok) return result.message;
    if (result.headerless)
      toast.info("Sem cabeçalho: usamos a ordem do modelo");
    openPreview("Dados colados", result.records);
    return null;
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setReading(true);
    const result = await readImportFile(file);
    setReading(false);
    if (inputRef.current) inputRef.current.value = "";
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    openPreview(file.name, result.records);
  }

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      className="hidden"
      aria-hidden
      tabIndex={-1}
      onChange={(event) => void handleFile(event.target.files?.[0])}
    />
  );

  return {
    reading,
    input,
    openPicker: () => inputRef.current?.click(),
    importPastedText,
  };
}

export function downloadImportTemplate(
  format: keyof typeof IMPORT_TEMPLATE_URL,
) {
  window.location.href = IMPORT_TEMPLATE_URL[format];
}
