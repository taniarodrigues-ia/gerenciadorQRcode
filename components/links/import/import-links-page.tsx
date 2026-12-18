"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ClipboardPasteIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderOpenIcon,
  Loader2Icon,
} from "lucide-react";
import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { PasteDataDialog } from "@/components/links/import/paste-data-dialog";
import { ImportEditor } from "@/components/links/import/import-editor";
import {
  ImportResult,
  type ImportSummaryResult,
} from "@/components/links/import/import-result";
import {
  downloadImportTemplate,
  useImportFilePicker,
} from "@/components/links/import/use-import-file-picker";
import {
  parseImportDraft,
  readImportDraftRaw,
  subscribeImportDraft,
} from "@/lib/links/import/draft-storage";

const noopSubscribe = () => () => {};

export function ImportLinksPage() {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const raw = useSyncExternalStore(
    subscribeImportDraft,
    readImportDraftRaw,
    () => null,
  );
  const draft = useMemo(() => parseImportDraft(raw), [raw]);
  const [result, setResult] = useState<ImportSummaryResult | null>(null);
  const picker = useImportFilePicker();
  const [pasteOpen, setPasteOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
      {picker.input}
      <PasteDataDialog
        open={pasteOpen}
        onOpenChange={setPasteOpen}
        onSubmit={picker.importPastedText}
      />
      <PageIntro
        title="Importar links"
        description="Revise as linhas do arquivo antes de gravar. Nada é salvo até você confirmar."
        actions={
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/links" />}
          >
            Voltar para links
          </Button>
        }
      />

      {!hydrated ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2Icon className="size-4 animate-spin" /> Carregando…
        </p>
      ) : result ? (
        <ImportResult
          result={result}
          onImportAnother={() => {
            setResult(null);
            picker.openPicker();
          }}
        />
      ) : draft ? (
        <ImportEditor
          key={draft.id}
          initialDraft={draft}
          onImported={setResult}
        />
      ) : (
        <section className="rounded-xl border border-dashed bg-card p-8 text-center">
          <h2 className="text-base font-semibold">
            Escolha um arquivo para importar
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
            Use um arquivo .csv ou .xlsx, ou cole as linhas da planilha, com as
            colunas titulo, slug, destino, tags e expira (dd/mm/aaaa hh:mm,
            opcional). Várias tags vão separadas por vírgula.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={picker.openPicker} disabled={picker.reading}>
              {picker.reading ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <FolderOpenIcon className="size-4" />
              )}
              {picker.reading ? "Lendo…" : "Escolher arquivo"}
            </Button>
            <Button variant="outline" onClick={() => setPasteOpen(true)}>
              <ClipboardPasteIcon className="size-4" />
              Colar dados
            </Button>
            <Button
              variant="outline"
              onClick={() => downloadImportTemplate("csv")}
            >
              <FileTextIcon className="size-4" />
              Baixar modelo CSV
            </Button>
            <Button
              variant="outline"
              onClick={() => downloadImportTemplate("xlsx")}
            >
              <FileSpreadsheetIcon className="size-4" />
              Baixar modelo Excel
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
