import { z } from "zod";

/** Alinhado com a constraint `tags_name_length` do banco (1 a 64 caracteres). */
export const tagNameSchema = z
  .string({ error: "Informe o nome da tag." })
  .trim()
  .min(1, "Informe o nome da tag.")
  .max(64, "O nome da tag pode ter no máximo 64 caracteres.");

export const tagIdSchema = z.uuid("Tag inválida.");

export const createTagSchema = z.object({ name: tagNameSchema });

export const renameTagSchema = z.object({
  id: tagIdSchema,
  name: tagNameSchema,
});
