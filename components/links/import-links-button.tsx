"use client";

import { useState } from "react";
import {
  ClipboardPasteIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderOpenIcon,
  Loader2Icon,
  UploadIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  downloadImportTemplate,
  useImportFilePicker,
} from "@/components/links/import/use-import-file-picker";
import { PasteDataDialog } from "@/components/links/import/paste-data-dialog";

export function ImportLinksButton() {
  const { reading, input, openPicker, importPastedText } =
    useImportFilePicker();
  const [pasteOpen, setPasteOpen] = useState(false);

  return (
    <>
      {input}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" className="h-10 gap-2" disabled={reading}>
              {reading ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <UploadIcon className="size-4" />
              )}
              {reading ? "Lendo…" : "Importar"}
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem onClick={openPicker}>
            <FolderOpenIcon />
            Escolher arquivo (CSV ou Excel)…
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setPasteOpen(true)}>
            <ClipboardPasteIcon />
            Colar dados
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => downloadImportTemplate("csv")}>
            <FileTextIcon />
            Baixar modelo CSV
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => downloadImportTemplate("xlsx")}>
            <FileSpreadsheetIcon />
            Baixar modelo Excel
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <PasteDataDialog
        open={pasteOpen}
        onOpenChange={setPasteOpen}
        onSubmit={importPastedText}
      />
    </>
  );
}
