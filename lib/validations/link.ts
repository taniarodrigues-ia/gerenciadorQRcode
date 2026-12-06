import { z } from "zod";

const customSlugSchema = z
  .string()
  .trim()
  .min(3, "O slug precisa ter pelo menos 3 caracteres.")
  .max(32, "O slug pode ter no máximo 32 caracteres.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use apenas letras minúsculas, números e hífens (sem espaços).",
  );

function normalizeDestinationUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const createLinkSchema = z.object({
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
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
