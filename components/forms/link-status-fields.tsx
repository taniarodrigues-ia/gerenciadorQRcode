"use client";

import { useState } from "react";
import { DestinationUrlField } from "@/components/forms/destination-url-field";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type LinkStatusFieldsProps = {
  defaultIsActive?: boolean;
  defaultInactiveHost?: string;
  inactiveUrlError?: string;
};

export function LinkStatusFields({
  defaultIsActive = true,
  defaultInactiveHost = "",
  inactiveUrlError,
}: LinkStatusFieldsProps) {
  const [isActive, setIsActive] = useState(defaultIsActive);

  return (
    <section className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
      <header className="space-y-2">
        <Label className="text-sm font-semibold">Status do link</Label>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Links inativos redirecionam para o endereço de link inativo ou para a
          página padrão do app.
        </p>
        <input
          type="hidden"
          name="linkActive"
          value={isActive ? "true" : "false"}
        />
        <div
          className="inline-flex w-full max-w-xs rounded-lg border border-border bg-background p-1"
          role="group"
          aria-label="Status do link"
        >
          {(
            [
              { value: true, label: "Ativo" },
              { value: false, label: "Inativo" },
            ] as const
          ).map((option) => {
            const selected = isActive === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => setIsActive(option.value)}
                className={cn(
                  "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  selected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                )}
                aria-pressed={selected}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </header>

      {!isActive ? (
        <DestinationUrlField
          fieldName="inactiveDestinationUrl"
          inputId="inactiveDestinationUrl"
          label="Link inativo"
          defaultHost={defaultInactiveHost}
          required={false}
          helpStyle="compact"
          helpText={
            <>
              Opcional. Se ficar em branco, quem escanear o QR verá a página{" "}
              <span className="font-mono text-foreground/80">
                /link-inativo
              </span>{" "}
              do gerenciador.
            </>
          }
          error={inactiveUrlError}
        />
      ) : null}
    </section>
  );
}
