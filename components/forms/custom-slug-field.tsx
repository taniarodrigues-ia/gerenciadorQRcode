"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { cn, stripShortLinkPrefixForInput } from "@/lib/utils";

type CustomSlugFieldProps = {
  shortLinkPrefix: string;
  error?: string;
};

const shellClassName =
  "flex h-11 w-full overflow-hidden rounded-lg border border-zinc-300 bg-white text-sm text-zinc-900 shadow-sm transition-colors focus-within:ring-2 focus-within:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:focus-within:ring-zinc-100/15";

export function CustomSlugField({
  shortLinkPrefix,
  error,
}: CustomSlugFieldProps) {
  const [slug, setSlug] = useState("");

  const describedBy = error
    ? "custom-slug-help custom-slug-error"
    : "custom-slug-help";

  function normalizeSlugInput(raw: string) {
    return stripShortLinkPrefixForInput(raw, shortLinkPrefix)
      .toLowerCase()
      .replace(/\s+/g, "-");
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="customSlug">Slug personalizado</Label>

      <div
        className={cn(
          shellClassName,
          error && "border-red-400 focus-within:ring-red-200",
        )}
      >
        <span
          className="flex max-w-[58%] shrink-0 items-center border-r border-zinc-200 bg-zinc-50 px-2.5 font-mono text-xs text-zinc-500 sm:max-w-[65%] sm:px-3 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
          title={shortLinkPrefix}
        >
          <span className="truncate">{shortLinkPrefix}</span>
        </span>
        <input
          id="customSlug"
          name="customSlug"
          type="text"
          value={slug}
          onChange={(event) => setSlug(normalizeSlugInput(event.target.value))}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData("text");
            setSlug(normalizeSlugInput(pasted));
          }}
          placeholder="primeiro-link"
          autoComplete="off"
          maxLength={32}
          spellCheck={false}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>

      <p
        id="custom-slug-help"
        className="text-sm text-zinc-500 dark:text-zinc-400"
      >
        Letras minúsculas, números e hífens. O link curto será{" "}
        <span className="break-all font-mono text-zinc-600 dark:text-zinc-300">
          {shortLinkPrefix}
          <span className="text-zinc-400 dark:text-zinc-500">
            {slug || "seu-slug"}
          </span>
        </span>
        .
      </p>

      {error ? (
        <p id="custom-slug-error" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
