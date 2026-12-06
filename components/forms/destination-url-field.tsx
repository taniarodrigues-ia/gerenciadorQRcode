"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { stripUrlSchemeForInput } from "@/lib/validations/link";
import { cn } from "@/lib/utils";

type DestinationUrlFieldProps = {
  error?: string;
};

const shellClassName =
  "flex h-11 w-full overflow-hidden rounded-lg border border-zinc-300 bg-white text-sm text-zinc-900 shadow-sm transition-colors focus-within:ring-2 focus-within:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:focus-within:ring-zinc-100/15";

export function DestinationUrlField({ error }: DestinationUrlFieldProps) {
  const [host, setHost] = useState("");

  const describedBy = error
    ? "destination-url-help destination-url-error"
    : "destination-url-help";

  return (
    <div className="space-y-2">
      <Label htmlFor="destinationUrl">URL de destino</Label>

      <input type="hidden" name="destinationUrl" value={host} />

      <div
        className={cn(
          shellClassName,
          error && "border-red-400 focus-within:ring-red-200",
        )}
      >
        <span
          className="flex shrink-0 items-center border-r border-zinc-200 bg-zinc-50 px-3 font-medium text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
          aria-hidden
        >
          https://
        </span>
        <input
          id="destinationUrl"
          type="text"
          inputMode="url"
          value={host}
          onChange={(event) =>
            setHost(stripUrlSchemeForInput(event.target.value))
          }
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData("text");
            setHost(stripUrlSchemeForInput(pasted));
          }}
          placeholder="www.google.com"
          autoComplete="url"
          required
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>

      <p
        id="destination-url-help"
        className="text-sm text-zinc-500 dark:text-zinc-400"
      >
        O prefixo{" "}
        <span className="font-mono text-zinc-600 dark:text-zinc-300">
          https://
        </span>{" "}
        é adicionado automaticamente.
      </p>

      {error ? (
        <p id="destination-url-error" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
