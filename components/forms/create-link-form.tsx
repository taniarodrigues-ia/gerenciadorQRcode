"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createLink, type CreateLinkState } from "@/app/actions/create-link";
import { notifyCreateLinkState } from "@/lib/create-link-toast";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSlugField } from "@/components/forms/custom-slug-field";
import { DestinationUrlField } from "@/components/forms/destination-url-field";
import { LinkExpirationFields } from "@/components/forms/link-expiration-fields";
import { RequiredLabelHint } from "@/components/forms/required-label-hint";
import {
  TagMultiSelect,
  type TagOption,
} from "@/components/forms/tag-multi-select";
import { FieldCallout } from "@/components/ui/field-callout";
import { requiredFieldMessages } from "@/lib/required-field-messages";
import { cn } from "@/lib/utils";

const initialState: CreateLinkState = { status: "idle" };

type CreateLinkFormProps = {
  tags: TagOption[];
  shortLinkPrefix: string;
};

export function CreateLinkForm({ tags, shortLinkPrefix }: CreateLinkFormProps) {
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

  const lastNotifiedKey = useRef("idle");
  const lastResetShortUrl = useRef<string | null>(null);
  const wasPending = useRef(false);
  const [formResetKey, setFormResetKey] = useState(0);
  const [hideSuccessSummary, setHideSuccessSummary] = useState(false);
  const [titleHint, setTitleHint] = useState<string | null>(null);

  const showSuccessSummary = state.status === "success" && !hideSuccessSummary;

  const titleServerError =
    state.status === "error" ? state.fieldErrors?.title?.[0] : undefined;
  const titleCallout = titleServerError ?? titleHint;

  useEffect(() => {
    if (isPending && !wasPending.current) {
      toast.info("Salvando link…");
    }
    wasPending.current = isPending;
  }, [isPending]);

  useEffect(() => {
    if (state.status === "idle") {
      lastNotifiedKey.current = "idle";
      return;
    }

    const key =
      state.status === "success"
        ? `success:${state.data.shortUrl}`
        : `error:${state.message}:${JSON.stringify(state.fieldErrors ?? {})}`;

    if (lastNotifiedKey.current === key) return;
    lastNotifiedKey.current = key;
    notifyCreateLinkState(state);
  }, [state]);

  useEffect(() => {
    if (state.status !== "success") return;
    if (lastResetShortUrl.current === state.data.shortUrl) return;

    lastResetShortUrl.current = state.data.shortUrl;
    setFormResetKey((current) => current + 1);
    setTitleHint(null);
    setHideSuccessSummary(false);
  }, [state]);

  function dismissSuccessSummaryIfVisible() {
    if (state.status === "success") {
      setHideSuccessSummary(true);
    }
  }

  return (
    <div className="space-y-8">
      <form
        key={formResetKey}
        action={formAction}
        className="space-y-5"
        noValidate
        onFocusCapture={dismissSuccessSummaryIfVisible}
        onInput={dismissSuccessSummaryIfVisible}
        onChangeCapture={dismissSuccessSummaryIfVisible}
      >
        <div className="space-y-2">
          <Label htmlFor="title">
            Título
            <RequiredLabelHint />
          </Label>
          <Input
            id="title"
            name="title"
            placeholder="Primeiro link"
            autoComplete="off"
            maxLength={120}
            required
            onChange={() => setTitleHint(null)}
            onBlur={(event) => {
              if (!event.target.value.trim()) {
                setTitleHint(requiredFieldMessages.title);
                return;
              }
              setTitleHint(null);
            }}
            className={cn(
              titleCallout && "border-red-400 focus-visible:ring-red-200",
            )}
            aria-invalid={Boolean(titleCallout)}
            aria-describedby={titleCallout ? "title-callout" : undefined}
          />
          {titleCallout ? (
            <FieldCallout
              id="title-callout"
              message={titleCallout}
              className="max-w-md"
            />
          ) : null}
        </div>

        <DestinationUrlField
          error={
            state.status === "error"
              ? state.fieldErrors?.destinationUrl?.[0]
              : undefined
          }
        />

        <CustomSlugField
          shortLinkPrefix={shortLinkPrefix}
          error={
            state.status === "error"
              ? state.fieldErrors?.customSlug?.[0]
              : undefined
          }
        />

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

      {showSuccessSummary ? (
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
