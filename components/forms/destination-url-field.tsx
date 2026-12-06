"use client";

import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { FieldCallout } from "@/components/ui/field-callout";
import { RequiredLabelHint } from "@/components/forms/required-label-hint";
import { requiredFieldMessages } from "@/lib/required-field-messages";
import { stripDestinationUrlForInput } from "@/lib/validations/link";
import { cn } from "@/lib/utils";

type DestinationUrlFieldProps = {
  error?: string;
  defaultHost?: string;
};

const shellClassName =
  "flex h-11 w-full overflow-hidden rounded-lg border border-zinc-300 bg-white text-sm text-zinc-900 shadow-sm transition-colors focus-within:ring-2 focus-within:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:focus-within:ring-zinc-100/15";

export function DestinationUrlField({
  error,
  defaultHost = "",
}: DestinationUrlFieldProps) {
  const [host, setHost] = useState(defaultHost);
  const [localHint, setLocalHint] = useState<string | null>(null);

  const calloutMessage = error ?? localHint;
  const describedBy = calloutMessage
    ? "destination-url-help destination-url-callout"
    : "destination-url-help";

  const shellClass = useMemo(
    () =>
      cn(
        shellClassName,
        calloutMessage &&
          "border-red-500 focus-within:border-red-500 focus-within:ring-red-200/80",
      ),
    [calloutMessage],
  );

  return (
    <div className="space-y-2">
      <Label htmlFor="destinationUrl">
        URL de destino
        <RequiredLabelHint />
      </Label>

      <input type="hidden" name="destinationUrl" value={host} />

      <div className={shellClass}>
        <span
          className="flex shrink-0 items-center border-r border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-medium text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
          aria-hidden
        >
          https://
        </span>
        <input
          id="destinationUrl"
          type="text"
          inputMode="url"
          value={host}
          onChange={(event) => {
            setLocalHint(null);
            setHost(stripDestinationUrlForInput(event.target.value));
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData("text");
            setHost(stripDestinationUrlForInput(pasted));
          }}
          onBlur={() => {
            if (!host.trim()) {
              setLocalHint(requiredFieldMessages.destinationUrl);
              return;
            }
            setLocalHint(null);
          }}
          autoComplete="url"
          required
          aria-invalid={Boolean(calloutMessage)}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>

      {calloutMessage ? (
        <FieldCallout
          id="destination-url-callout"
          message={calloutMessage}
          className="max-w-md"
        />
      ) : null}

      <p
        id="destination-url-help"
        className="text-sm text-zinc-500 dark:text-zinc-400"
      >
        O prefixo{" "}
        <span className="font-mono text-zinc-600 dark:text-zinc-300">
          https://
        </span>{" "}
        é adicionado automaticamente. Digite host e caminho, por exemplo{" "}
        <span className="font-mono text-zinc-600 dark:text-zinc-300">
          app-tech-virid.vercel.app
        </span>{" "}
        ou{" "}
        <span className="font-mono text-zinc-600 dark:text-zinc-300">
          www.seusite.com.br/pagina
        </span>
        . Em URLs{" "}
        <span className="font-mono text-zinc-600 dark:text-zinc-300">
          *.vercel.app
        </span>
        , não use{" "}
        <span className="font-mono text-zinc-600 dark:text-zinc-300">www.</span>{" "}
        no início — o certificado HTTPS da Vercel não cobre esse formato.
      </p>
    </div>
  );
}
