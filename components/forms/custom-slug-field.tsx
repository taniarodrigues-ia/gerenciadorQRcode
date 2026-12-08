"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import {
  customSlugSchema,
  slugUnavailableMessage,
} from "@/lib/validations/link";
import {
  getClientSlugCheckCache,
  setClientSlugCheckCache,
  SLUG_CHECK_DEBOUNCE_MS,
  type SlugCheckPayload,
} from "@/lib/slug-check-client";
import { FieldCallout } from "@/components/ui/field-callout";
import {
  FieldRequiredMark,
  type FieldRequiredStyle,
} from "@/components/forms/field-required-mark";
import { requiredFieldMessages } from "@/lib/required-field-messages";
import {
  formCompoundInputClass,
  formCompoundPrefixClass,
  formCompoundShellClass,
} from "@/components/forms/form-control-styles";
import { cn, stripShortLinkPrefixForInput } from "@/lib/utils";

type CustomSlugFieldProps = {
  shortLinkPrefix: string;
  error?: string;
  defaultSlug?: string;
  excludeLinkId?: string;
  requiredStyle?: FieldRequiredStyle;
  helpStyle?: "full" | "compact";
};

type AsyncSlugCheck = {
  slug: string;
  status: "checking" | "available" | "taken";
};

export function CustomSlugField({
  shortLinkPrefix,
  error,
  defaultSlug = "",
  excludeLinkId,
  requiredStyle = "hint",
  helpStyle = "full",
}: CustomSlugFieldProps) {
  const [slug, setSlug] = useState(defaultSlug);
  const [asyncCheck, setAsyncCheck] = useState<AsyncSlugCheck | null>(null);
  const [rateLimitMessage, setRateLimitMessage] = useState("");
  const [checkTrigger, setCheckTrigger] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const immediateCheckRef = useRef(false);
  const [requiredHint, setRequiredHint] = useState<string | null>(null);
  const statusId = useId();
  const calloutId = useId();

  const parsedSlug = useMemo(() => customSlugSchema.safeParse(slug), [slug]);
  const isValidSlug = parsedSlug.success;
  const validatedSlug = isValidSlug ? parsedSlug.data : null;

  const invalidMessage = useMemo(() => {
    if (!slug || isValidSlug) return "";
    return parsedSlug.error.issues[0]?.message ?? "Use um slug válido.";
  }, [slug, isValidSlug, parsedSlug]);

  const resolvedSlugCheck = useMemo((): AsyncSlugCheck | null => {
    if (!validatedSlug) return null;
    if (asyncCheck?.slug === validatedSlug) return asyncCheck;
    const cached = getClientSlugCheckCache(validatedSlug);
    if (cached) return { slug: validatedSlug, status: cached };
    return null;
  }, [validatedSlug, asyncCheck]);

  const serverShowsUnavailable =
    error === slugUnavailableMessage ||
    error === "Escolha outro slug." ||
    error === "Este slug já está em uso.";
  const showTaken =
    serverShowsUnavailable || resolvedSlugCheck?.status === "taken";
  const showAvailable = resolvedSlugCheck?.status === "available";
  const showChecking =
    Boolean(validatedSlug) &&
    (!resolvedSlugCheck || resolvedSlugCheck.status === "checking");
  const showInvalid = Boolean(slug) && !isValidSlug && !showTaken;

  const statusMessage = (() => {
    if (showChecking) return "Verificando disponibilidade…";
    if (showAvailable) return "Slug disponível.";
    return "";
  })();

  const fieldCallout = useMemo(() => {
    if (error) return { message: error, variant: "error" as const };
    if (rateLimitMessage) {
      return { message: rateLimitMessage, variant: "warning" as const };
    }
    if (showTaken) {
      return { message: slugUnavailableMessage, variant: "error" as const };
    }
    if (showInvalid)
      return { message: invalidMessage, variant: "error" as const };
    if (requiredHint)
      return { message: requiredHint, variant: "error" as const };
    return null;
  }, [
    error,
    rateLimitMessage,
    showTaken,
    showInvalid,
    invalidMessage,
    requiredHint,
  ]);

  const describedByParts = [statusId];
  if (fieldCallout) describedByParts.unshift(calloutId);
  if (!fieldCallout) describedByParts.unshift("custom-slug-help");

  function normalizeSlugInput(raw: string) {
    return stripShortLinkPrefixForInput(raw, shortLinkPrefix)
      .toLowerCase()
      .replace(/\s+/g, "-");
  }

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    if (!slug) {
      input.setCustomValidity("");
      return;
    }

    if (!isValidSlug) {
      input.setCustomValidity(invalidMessage);
      return;
    }

    if (resolvedSlugCheck?.status === "taken" || serverShowsUnavailable) {
      input.setCustomValidity(slugUnavailableMessage);
      return;
    }

    if (resolvedSlugCheck?.status === "available") {
      input.setCustomValidity("");
      return;
    }

    input.setCustomValidity("Verificando disponibilidade do slug…");
  }, [
    slug,
    isValidSlug,
    invalidMessage,
    resolvedSlugCheck?.status,
    serverShowsUnavailable,
  ]);

  useEffect(() => {
    if (!validatedSlug) return;

    const immediate = immediateCheckRef.current;
    immediateCheckRef.current = false;

    if (!immediate && getClientSlugCheckCache(validatedSlug)) {
      return;
    }

    const controller = new AbortController();
    const slugToCheck = validatedSlug;
    const delay = immediate ? 0 : SLUG_CHECK_DEBOUNCE_MS;

    const timeoutId = window.setTimeout(() => {
      setAsyncCheck({ slug: slugToCheck, status: "checking" });

      void (async () => {
        try {
          const checkParams = new URLSearchParams({
            slug: slugToCheck,
          });
          if (excludeLinkId) {
            checkParams.set("excludeLinkId", excludeLinkId);
          }
          const response = await fetch(
            `/api/slugs/check?${checkParams.toString()}`,
            { signal: controller.signal },
          );
          const payload = (await response.json()) as SlugCheckPayload;

          if (controller.signal.aborted) return;

          if (response.status === 429) {
            setAsyncCheck(null);
            setRateLimitMessage(
              payload.error?.message ??
                "Muitas verificações. Aguarde um momento.",
            );
            return;
          }

          if (payload.data?.available) {
            setClientSlugCheckCache(slugToCheck, "available");
            setAsyncCheck({ slug: slugToCheck, status: "available" });
            return;
          }

          if (payload.data?.reason === "taken") {
            setClientSlugCheckCache(slugToCheck, "taken");
            setAsyncCheck({ slug: slugToCheck, status: "taken" });
            return;
          }

          setAsyncCheck(null);
        } catch (fetchError) {
          if (controller.signal.aborted) return;
          if (
            fetchError instanceof DOMException &&
            fetchError.name === "AbortError"
          ) {
            return;
          }
          setAsyncCheck(null);
        }
      })();
    }, delay);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [validatedSlug, checkTrigger, excludeLinkId]);

  function requestSlugCheck(immediate: boolean) {
    if (!validatedSlug) return;
    immediateCheckRef.current = immediate;
    setCheckTrigger((current) => current + 1);
  }

  const shellEmphasis =
    showTaken || showInvalid || Boolean(error)
      ? "error"
      : showAvailable
        ? "success"
        : "default";

  return (
    <div className="space-y-2">
      <Label htmlFor="customSlug">
        Slug personalizado
        <FieldRequiredMark style={requiredStyle} />
      </Label>

      <div className={formCompoundShellClass({ emphasis: shellEmphasis })}>
        <span
          className={cn(formCompoundPrefixClass, "text-xs sm:text-sm")}
          title={shortLinkPrefix}
        >
          <span className="truncate">{shortLinkPrefix}</span>
        </span>
        <input
          ref={inputRef}
          id="customSlug"
          name="customSlug"
          type="text"
          value={slug}
          onChange={(event) => {
            setRateLimitMessage("");
            setRequiredHint(null);
            setSlug(normalizeSlugInput(event.target.value));
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData("text");
            setSlug(normalizeSlugInput(pasted));
          }}
          onBlur={() => {
            if (!slug.trim()) {
              setRequiredHint(requiredFieldMessages.customSlug);
            } else {
              setRequiredHint(null);
            }
            requestSlugCheck(true);
          }}
          placeholder="primeiro-link"
          autoComplete="off"
          maxLength={32}
          spellCheck={false}
          required
          aria-invalid={Boolean(fieldCallout)}
          aria-describedby={describedByParts.join(" ")}
          className={formCompoundInputClass}
        />
      </div>

      {fieldCallout ? (
        <FieldCallout
          id={calloutId}
          message={fieldCallout.message}
          variant={fieldCallout.variant}
          className="max-w-md"
        />
      ) : null}

      <p
        id="custom-slug-help"
        className={cn(
          "text-sm text-muted-foreground",
          fieldCallout && "hidden",
        )}
      >
        {helpStyle === "compact" ? (
          <>
            Use apenas letras minúsculas, números e hifens (3 a 64 caracteres).
          </>
        ) : (
          <>
            Letras minúsculas, números e hífens. O link curto será{" "}
            <span className="break-all font-mono text-foreground/80">
              {shortLinkPrefix}
              <span className="text-muted-foreground">
                {slug || "seu-slug"}
              </span>
            </span>
            .
          </>
        )}
      </p>

      <p
        id={statusId}
        role="status"
        aria-live="polite"
        className={cn(
          "text-sm",
          !statusMessage && "sr-only",
          showChecking && "text-zinc-500 dark:text-zinc-400",
          showAvailable && "text-emerald-700 dark:text-emerald-400",
        )}
      >
        {statusMessage}
      </p>
    </div>
  );
}
