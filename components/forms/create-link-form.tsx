"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createLink, type CreateLinkState } from "@/app/actions/create-link";
import { updateLink, type UpdateLinkState } from "@/app/actions/update-link";
import { notifyCreateLinkState } from "@/lib/create-link-toast";
import { notifyUpdateLinkState } from "@/lib/update-link-toast";
import type { LinkFormInitial } from "@/lib/links/link-form-initial";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSlugField } from "@/components/forms/custom-slug-field";
import { DestinationUrlField } from "@/components/forms/destination-url-field";
import { LinkExpirationFields } from "@/components/forms/link-expiration-fields";
import { LinkStatusFields } from "@/components/forms/link-status-fields";
import { FieldRequiredMark } from "@/components/forms/field-required-mark";
import {
  TagMultiSelect,
  type TagOption,
} from "@/components/forms/tag-multi-select";
import { LinkQrCode } from "@/components/links/link-qr-code";
import { FieldCallout } from "@/components/ui/field-callout";
import { requiredFieldMessages } from "@/lib/required-field-messages";
import { formSimpleInputClass } from "@/components/forms/form-control-styles";
import { hoverSurfaceClass, hoverTransitionClass } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

const initialCreateState: CreateLinkState = { status: "idle" };
const initialUpdateState: UpdateLinkState = { status: "idle" };

type CreateLinkFormProps = {
  tags: TagOption[];
  shortLinkPrefix: string;
  variant?: "page" | "dialog";
  mode?: "create" | "edit";
  initial?: LinkFormInitial;
  onCreatedSuccess?: (data: {
    shortUrl: string;
    destinationUrl: string;
  }) => void;
};

export function CreateLinkForm({
  tags,
  shortLinkPrefix,
  variant = "page",
  mode = "create",
  initial,
  onCreatedSuccess,
}: CreateLinkFormProps) {
  const isEdit = mode === "edit";

  const [createState, createAction, isCreatePending] = useActionState(
    createLink,
    initialCreateState,
  );
  const [updateState, updateAction, isUpdatePending] = useActionState(
    updateLink,
    initialUpdateState,
  );

  const state = isEdit ? updateState : createState;
  const formAction = isEdit ? updateAction : createAction;
  const isPending = isEdit ? isUpdatePending : isCreatePending;

  const hasFieldErrors =
    state.status === "error" &&
    Boolean(
      state.fieldErrors?.title ||
      state.fieldErrors?.destinationUrl ||
      state.fieldErrors?.customSlug ||
      state.fieldErrors?.tagIds ||
      state.fieldErrors?.expiresAt ||
      state.fieldErrors?.inactiveDestinationUrl ||
      state.fieldErrors?.expiredDestinationUrl,
    );

  const lastNotifiedKey = useRef("idle");
  const lastResetShortUrl = useRef<string | null>(null);
  const lastDialogSuccessKey = useRef<string | null>(null);
  const wasPending = useRef(false);
  const [formResetKey, setFormResetKey] = useState(0);
  const [hideSuccessSummary, setHideSuccessSummary] = useState(false);
  const [titleHint, setTitleHint] = useState<string | null>(null);

  const showSuccessSummary =
    !isEdit &&
    variant === "page" &&
    state.status === "success" &&
    !hideSuccessSummary;

  const titleServerError =
    state.status === "error" ? state.fieldErrors?.title?.[0] : undefined;
  const titleCallout = titleServerError ?? titleHint;

  useEffect(() => {
    if (isPending && !wasPending.current) {
      toast.info(isEdit ? "Atualizando link…" : "Salvando link…");
    }
    wasPending.current = isPending;
  }, [isPending, isEdit]);

  useEffect(() => {
    if (state.status === "idle") {
      lastNotifiedKey.current = "idle";
      return;
    }

    const key =
      state.status === "success"
        ? `success:${isEdit ? initial?.linkId : state.data.shortUrl}`
        : `error:${state.message}:${JSON.stringify(state.fieldErrors ?? {})}`;

    if (lastNotifiedKey.current === key) return;
    lastNotifiedKey.current = key;

    if (isEdit) {
      notifyUpdateLinkState(state as UpdateLinkState);
    } else {
      notifyCreateLinkState(state as CreateLinkState);
    }
  }, [state, isEdit, initial?.linkId]);

  useEffect(() => {
    if (isEdit || state.status !== "success") return;
    if (lastResetShortUrl.current === state.data.shortUrl) return;

    lastResetShortUrl.current = state.data.shortUrl;
    setFormResetKey((current) => current + 1);
    setTitleHint(null);
    setHideSuccessSummary(false);
  }, [state, isEdit]);

  useEffect(() => {
    if (variant !== "dialog" || state.status !== "success") return;

    const key = isEdit ? `edit:${initial?.linkId}` : state.data.shortUrl;
    if (lastDialogSuccessKey.current === key) return;
    lastDialogSuccessKey.current = key;
    onCreatedSuccess?.(state.data);
  }, [state, variant, onCreatedSuccess, isEdit, initial?.linkId]);

  function dismissSuccessSummaryIfVisible() {
    if (variant === "dialog" || isEdit) return;
    if (state.status === "success") {
      setHideSuccessSummary(true);
    }
  }

  const formInstanceKey = isEdit
    ? `edit-${initial?.linkId ?? "unknown"}`
    : `create-${formResetKey}`;

  const requiredStyle =
    variant === "dialog" || variant === "page" ? "asterisk" : "hint";
  const fieldHelpStyle =
    variant === "dialog" || variant === "page" ? "compact" : "full";

  return (
    <div className={variant === "dialog" ? "space-y-5" : "space-y-8"}>
      {variant === "dialog" || variant === "page" ? (
        <p className="text-sm text-muted-foreground">
          Campos com <span className="text-destructive">*</span> são
          obrigatórios.
        </p>
      ) : null}
      <form
        key={formInstanceKey}
        action={formAction}
        className="space-y-5"
        noValidate
        onFocusCapture={dismissSuccessSummaryIfVisible}
        onInput={dismissSuccessSummaryIfVisible}
        onChangeCapture={dismissSuccessSummaryIfVisible}
      >
        {isEdit && initial ? (
          <input type="hidden" name="linkId" value={initial.linkId} />
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="title">
            Título
            <FieldRequiredMark style={requiredStyle} />
          </Label>
          <Input
            id="title"
            name="title"
            placeholder="Campanha Black Friday"
            defaultValue={initial?.title}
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
              formSimpleInputClass,
              titleCallout &&
                "border-destructive focus-visible:ring-destructive/20",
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
          key={`dest-${formInstanceKey}`}
          defaultHost={initial?.destinationHost}
          requiredStyle={requiredStyle}
          helpStyle={fieldHelpStyle}
          error={
            state.status === "error"
              ? state.fieldErrors?.destinationUrl?.[0]
              : undefined
          }
        />

        <CustomSlugField
          key={`slug-${formInstanceKey}`}
          shortLinkPrefix={shortLinkPrefix}
          defaultSlug={initial?.slug}
          excludeLinkId={initial?.linkId}
          requiredStyle={requiredStyle}
          helpStyle={fieldHelpStyle}
          error={
            state.status === "error"
              ? state.fieldErrors?.customSlug?.[0]
              : undefined
          }
        />

        <TagMultiSelect
          key={`tags-${formInstanceKey}`}
          tags={tags}
          defaultSelectedIds={initial?.tagIds}
          error={
            state.status === "error"
              ? state.fieldErrors?.tagIds?.[0]
              : undefined
          }
        />

        <LinkStatusFields
          key={`status-${formInstanceKey}`}
          defaultIsActive={initial?.isActive ?? true}
          defaultInactiveHost={initial?.inactiveDestinationHost}
          inactiveUrlError={
            state.status === "error"
              ? state.fieldErrors?.inactiveDestinationUrl?.[0]
              : undefined
          }
        />

        <LinkExpirationFields
          key={`exp-${formInstanceKey}`}
          defaultExpiresAt={initial?.expiresAt}
          defaultExpiredHost={initial?.expiredDestinationHost}
          error={
            state.status === "error"
              ? state.fieldErrors?.expiresAt?.[0]
              : undefined
          }
          expiredUrlError={
            state.status === "error"
              ? state.fieldErrors?.expiredDestinationUrl?.[0]
              : undefined
          }
        />

        {state.status === "error" && !hasFieldErrors ? (
          <FieldCallout message={state.message} variant="error" />
        ) : null}

        <Button
          type="submit"
          disabled={isPending}
          size="lg"
          className="h-10 w-full"
        >
          {isPending
            ? "Salvando…"
            : isEdit
              ? "Salvar alterações"
              : "Criar link"}
        </Button>
      </form>

      {showSuccessSummary ? (
        <section
          aria-live="polite"
          className={cn(
            "rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 sm:p-5 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100",
            hoverTransitionClass,
            hoverSurfaceClass,
          )}
        >
          <h2 className="text-base font-semibold">Link criado</h2>
          <p className="mt-1 text-sm text-emerald-900/80 dark:text-emerald-100/80">
            Escaneie o QR Code ou copie o link curto abaixo.
          </p>
          {state.status === "success" ? (
            <div className="mt-4 flex w-full min-w-0 justify-center px-0.5">
              <LinkQrCode
                shortUrl={state.data.shortUrl}
                className="max-w-[min(100%,18rem)]"
                caption="O QR aponta para o link curto."
              />
            </div>
          ) : null}
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-900/70 dark:text-emerald-200/80">
              Link curto
            </p>
            <code className="block min-w-0 break-all rounded-lg bg-white/70 px-3 py-2 font-mono text-xs leading-relaxed text-emerald-950 sm:text-sm dark:bg-emerald-950/40 dark:text-emerald-50">
              {state.status === "success" ? state.data.shortUrl : ""}
            </code>
          </div>
          <p className="mt-3 text-sm">
            Destino:{" "}
            {state.status === "success" ? (
              <a
                href={state.data.destinationUrl}
                className="underline underline-offset-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                {state.data.destinationUrl}
              </a>
            ) : null}
          </p>
        </section>
      ) : null}
    </div>
  );
}
