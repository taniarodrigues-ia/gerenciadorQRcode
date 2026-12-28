import { z } from "zod";
import { parseAppDateTime } from "@/lib/app-time-zone";

export const slugUnavailableMessage = "Slug indisponível.";

export const customSlugSchema = z
  .string()
  .trim()
  .min(3, "O slug precisa ter pelo menos 3 caracteres.")
  .max(32, "O slug pode ter no máximo 32 caracteres.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use apenas letras minúsculas, números e hífens (sem espaços).",
  );

function parseBooleanField(value: unknown): boolean {
  return value === true || value === "true" || value === "on";
}

function parseLinkActiveField(value: unknown): boolean {
  if (value === false || value === "false") return false;
  return parseBooleanField(value);
}

function parseOptionalUrlInput(value: unknown): string {
  return value == null ? "" : String(value).trim();
}

function optionalRedirectDestinationUrl(
  value: string,
  ctx: z.RefinementCtx,
  path: "inactiveDestinationUrl" | "expiredDestinationUrl",
  invalidMessage: string,
): string | null {
  if (!value) return null;
  const normalized = normalizeDestinationUrl(value);
  const parsed = z.string().url().safeParse(normalized);
  if (!parsed.success) {
    ctx.addIssue({
      code: "custom",
      path: [path],
      message: invalidMessage,
    });
    return null;
  }
  return normalized;
}

export function stripUrlSchemeForInput(value: string): string {
  return value.trim().replace(/^https?:\/\//i, "");
}

/** Valor editável no campo (sem `https://`). */
export function stripDestinationUrlForInput(value: string): string {
  return stripUrlSchemeForInput(value);
}

/** `*.vercel.app` cobre `projeto.vercel.app`, não `www.projeto.vercel.app`. */
function fixVercelPreviewHostname(hostname: string): string {
  if (/^www\.[a-z0-9-]+\.vercel\.app$/i.test(hostname)) {
    return hostname.replace(/^www\./i, "");
  }
  return hostname;
}

export function normalizeDestinationUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed.replace(/^http:\/\//i, "https://")
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    parsed.hostname = fixVercelPreviewHostname(parsed.hostname);
    return parsed.toString();
  } catch {
    return withScheme;
  }
}

export const createLinkSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Informe o título.")
      .max(120, "O título pode ter no máximo 120 caracteres."),
    destinationUrl: z
      .string()
      .trim()
      .min(1, "Informe a URL de destino.")
      .max(2048, "A URL é muito longa.")
      .transform(normalizeDestinationUrl)
      .pipe(z.string().url("Informe uma URL válida.")),
    customSlug: z.preprocess(
      (value) => (value == null ? "" : String(value)),
      z
        .string()
        .trim()
        .min(1, "Informe o slug personalizado.")
        .pipe(customSlugSchema),
    ),
    tagIds: z
      .array(z.uuid("Tag inválida."))
      .max(20, "Selecione no máximo 20 tags.")
      .default([]),
    linkExpires: z.preprocess(parseBooleanField, z.boolean().default(false)),
    expiresAt: z.preprocess(
      (value) => (value == null ? "" : String(value).trim()),
      z.string().default(""),
    ),
    linkActive: z.preprocess(parseLinkActiveField, z.boolean().default(true)),
    inactiveDestinationUrl: z.preprocess(
      parseOptionalUrlInput,
      z.string().default(""),
    ),
    expiredDestinationUrl: z.preprocess(
      parseOptionalUrlInput,
      z.string().default(""),
    ),
  })
  .superRefine((data, ctx) => {
    if (!data.linkActive) {
      optionalRedirectDestinationUrl(
        data.inactiveDestinationUrl,
        ctx,
        "inactiveDestinationUrl",
        "Informe uma URL válida para o link inativo.",
      );
    }

    if (!data.linkExpires) {
      return;
    }

    optionalRedirectDestinationUrl(
      data.expiredDestinationUrl,
      ctx,
      "expiredDestinationUrl",
      "Informe uma URL válida para o link de página expirada.",
    );

    if (!data.expiresAt) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Informe a data e hora de expiração.",
      });
      return;
    }

    const parsed = parseAppDateTime(data.expiresAt);
    if (Number.isNaN(parsed.getTime())) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Data ou hora inválida.",
      });
      return;
    }

    if (parsed.getTime() <= Date.now()) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "A expiração precisa ser depois do momento atual.",
      });
    }
  });

export function expiresAtToIso(value: string): string {
  return parseAppDateTime(value).toISOString();
}

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export const linkIdSchema = z.string().uuid("Link inválido.");

export const linkIdsBulkSchema = z
  .array(linkIdSchema)
  .min(1, "Selecione pelo menos um link.")
  .max(100, "Selecione no máximo 100 links por vez.");

export const bulkLinkTagsSchema = z.object({
  linkIds: linkIdsBulkSchema,
  tagIds: z
    .array(z.string().uuid("Tag inválida."))
    .max(20, "Selecione no máximo 20 tags.")
    .default([]),
});
