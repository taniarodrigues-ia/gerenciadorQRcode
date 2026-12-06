import { z } from "zod";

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

export function stripUrlSchemeForInput(value: string): string {
  return value.trim().replace(/^https?:\/\//i, "");
}

/** Valor editável no campo (sem `https://` nem `www.`). */
export function stripDestinationUrlForInput(value: string): string {
  return stripUrlSchemeForInput(value).replace(/^www\./i, "");
}

function normalizeDestinationUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const hostAndPath = trimmed.replace(/^www\./i, "");
  return `https://www.${hostAndPath}`;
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
  })
  .superRefine((data, ctx) => {
    if (!data.linkExpires) {
      return;
    }

    if (!data.expiresAt) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Informe a data e hora de expiração.",
      });
      return;
    }

    const parsed = new Date(data.expiresAt);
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
  return new Date(value).toISOString();
}

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export const linkIdSchema = z.string().uuid("Link inválido.");
