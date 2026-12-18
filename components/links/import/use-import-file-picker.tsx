"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { saveImportDraft } from "@/lib/links/import/draft-storage";
import { recordsToImportRows } from "@/lib/links/import/normalize";
import { readImportFile } from "@/lib/links/import/read-import-file";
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
    saveImportDraft({
      id: crypto.randomUUID(),
      fileName: file.name,
      rows: recordsToImportRows(result.records),
      tagDecisions: {},
    });
    router.push("/links/importar");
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
  };
}

export function downloadImportTemplate(
  format: keyof typeof IMPORT_TEMPLATE_URL,
) {
  window.location.href = IMPORT_TEMPLATE_URL[format];
}
