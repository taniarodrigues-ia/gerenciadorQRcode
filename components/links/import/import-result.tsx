"use client";

import Link from "next/link";
import { CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ImportSummaryResult = {
  created: number;
  updated: number;
  ignored: number;
  failed: { line: number; message: string }[];
};

type ImportResultProps = {
  result: ImportSummaryResult;
  onImportAnother: () => void;
};

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export function ImportResult({ result, onImportAnother }: ImportResultProps) {
  return (
    <section className="rounded-xl border bg-card p-6" aria-live="polite">
      <div className="flex items-start gap-3">
        <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-emerald-600" />
        <div className="min-w-0 space-y-1">
          <h2 className="text-lg font-semibold">Importação concluída</h2>
          <p className="text-sm text-muted-foreground">
            {plural(result.created, "criado", "criados")} ·{" "}
            {plural(result.updated, "atualizado", "atualizados")} ·{" "}
            {plural(result.ignored, "ignorado", "ignorados")} ·{" "}
            {plural(result.failed.length, "com erro", "com erro")}
          </p>
        </div>
      </div>

      {result.failed.length > 0 ? (
        <ul className="mt-4 max-h-64 space-y-1 overflow-y-auto rounded-lg border bg-muted/30 p-3 text-sm">
          {result.failed.map((item) => (
            <li key={item.line}>
              <span className="font-medium">Linha {item.line}:</span>{" "}
              <span className="text-destructive">{item.message}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button nativeButton={false} render={<Link href="/links" />}>
          Ver links
        </Button>
        <Button variant="outline" onClick={onImportAnother}>
          Importar outro arquivo
        </Button>
      </div>
    </section>
  );
}
