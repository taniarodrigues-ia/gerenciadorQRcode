"use client";

import { useActionState } from "react";
import { createLink, type CreateLinkState } from "@/app/actions/create-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkExpirationFields } from "@/components/forms/link-expiration-fields";
import {
  TagMultiSelect,
  type TagOption,
} from "@/components/forms/tag-multi-select";

const initialState: CreateLinkState = { status: "idle" };

type CreateLinkFormProps = {
  tags: TagOption[];
};

export function CreateLinkForm({ tags }: CreateLinkFormProps) {
  const [state, formAction, isPending] = useActionState(
    createLink,
    initialState,
  );

  const hasFieldErrors =
    state.status === "error" &&
    Boolean(
      state.fieldErrors?.title ||
      state.fieldErrors?.destinationUrl ||
      state.fieldErrors?.customSlug ||
      state.fieldErrors?.tagIds ||
      state.fieldErrors?.expiresAt,
    );

  return (
    <div className="space-y-8">
      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="title">Título</Label>
          <Input
            id="title"
            name="title"
            placeholder="Primeiro link"
            autoComplete="off"
            maxLength={120}
            required
            aria-invalid={Boolean(
              state.status === "error" && state.fieldErrors?.title,
            )}
            aria-describedby={
              state.status === "error" && state.fieldErrors?.title
                ? "title-error"
                : undefined
            }
          />
          {state.status === "error" && state.fieldErrors?.title?.[0] ? (
            <p id="title-error" className="text-sm text-red-600">
              {state.fieldErrors.title[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="destinationUrl">URL de destino</Label>
          <Input
            id="destinationUrl"
            name="destinationUrl"
            type="text"
            inputMode="url"
            placeholder="www.google.com"
            autoComplete="url"
            required
            aria-invalid={Boolean(
              state.status === "error" && state.fieldErrors?.destinationUrl,
            )}
            aria-describedby={
              state.status === "error" && state.fieldErrors?.destinationUrl
                ? "destination-url-error"
                : undefined
            }
          />
          {state.status === "error" &&
          state.fieldErrors?.destinationUrl?.[0] ? (
            <p id="destination-url-error" className="text-sm text-red-600">
              {state.fieldErrors.destinationUrl[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="customSlug">Slug personalizado</Label>
          <Input
            id="customSlug"
            name="customSlug"
            placeholder="primeiro-link"
            autoComplete="off"
            maxLength={32}
            spellCheck={false}
            required
            aria-invalid={Boolean(
              state.status === "error" && state.fieldErrors?.customSlug,
            )}
            aria-describedby="custom-slug-help custom-slug-error"
          />
          <p
            id="custom-slug-help"
            className="text-sm text-zinc-500 dark:text-zinc-400"
          >
            Letras minúsculas, números e hífens.
          </p>
          {state.status === "error" && state.fieldErrors?.customSlug?.[0] ? (
            <p id="custom-slug-error" className="text-sm text-red-600">
              {state.fieldErrors.customSlug[0]}
            </p>
          ) : null}
        </div>

        <TagMultiSelect
          tags={tags}
          error={
            state.status === "error"
              ? state.fieldErrors?.tagIds?.[0]
              : undefined
          }
        />

        <LinkExpirationFields
          error={
            state.status === "error"
              ? state.fieldErrors?.expiresAt?.[0]
              : undefined
          }
        />

        {state.status === "error" && !hasFieldErrors ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {state.message}
          </p>
        ) : null}

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? "Salvando…" : "Criar link"}
        </Button>
      </form>

      {state.status === "success" ? (
        <section
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100"
        >
          <h2 className="text-base font-semibold">Link criado</h2>
          <p className="mt-1 text-sm text-emerald-900/80">
            Use o endereço abaixo no QR Code (em breve nesta tela).
          </p>
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-900/70">
              Link curto
            </p>
            <code className="block overflow-x-auto rounded-lg bg-white/70 px-3 py-2 font-mono text-sm text-emerald-950">
              {state.data.shortUrl}
            </code>
          </div>
          <p className="mt-3 text-sm">
            Destino:{" "}
            <a
              href={state.data.destinationUrl}
              className="underline underline-offset-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              {state.data.destinationUrl}
            </a>
          </p>
        </section>
      ) : null}
    </div>
  );
}
