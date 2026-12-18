"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type PasteDataDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Devolve a mensagem de erro, ou null quando abriu a prévia. */
  onSubmit: (text: string) => string | null;
};

export function PasteDataDialog({
  open,
  onOpenChange,
  onSubmit,
}: PasteDataDialogProps) {
  const textareaId = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  function close(next: boolean) {
    if (!next) {
      setText("");
      setError(null);
    }
    onOpenChange(next);
  }

  function submit() {
    const message = onSubmit(text);
    if (message) {
      setError(message);
      return;
    }
    close(false);
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Colar dados</DialogTitle>
          <DialogDescription>
            Copie as linhas da planilha e cole aqui (⌘V ou Ctrl+V). Colunas:
            titulo, slug, destino, tags, expira (dd/mm/aaaa ou dd/mm/aaaa
            hh:mm). O cabeçalho é opcional: sem ele, usamos essa ordem.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label htmlFor={textareaId} className="sr-only">
            Dados da planilha
          </label>
          <Textarea
            id={textareaId}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setError(null);
            }}
            rows={8}
            spellCheck={false}
            placeholder={
              "titulo\tslug\tdestino\ttags\texpira\nLink 1\tlink 1\thttps://exemplo.com\tMarketing\t31/12/2030"
            }
            className="max-h-80 min-h-40 font-mono text-xs"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${textareaId}-erro` : undefined}
            autoFocus
          />
          {error ? (
            <p id={`${textareaId}-erro`} className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>
            Cancelar
          </Button>
          <Button onClick={submit} disabled={!text.trim()}>
            Continuar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
