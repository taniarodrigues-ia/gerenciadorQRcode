"use server";

import { createClient } from "@/lib/supabase/server";
import {
  createTagSchema,
  renameTagSchema,
  tagIdSchema,
} from "@/lib/validations/tag";

export type ManageTagResult =
  { status: "success" } | { status: "error"; message: string };

const RLS_HINT =
  "No Supabase, aplique a migration 20261217120000_tags_manage_public (SQL Editor ou supabase db push) e tente de novo.";

/** Traduz erros do Postgres/Supabase para mensagens em português. */
function friendlyDbError(
  error: { code?: string; message: string },
  action: "criar" | "renomear" | "excluir",
): string {
  // 42501 = bloqueado por política RLS
  if (error.code === "42501") {
    return `O banco ainda não permite ${action} tags. ${RLS_HINT}`;
  }
  // 23505 = nome duplicado (índice único tags_name_key)
  if (error.code === "23505") {
    return "Já existe uma tag com esse nome.";
  }
  // 23503 = tag em uso e FK ainda sem cascata
  if (error.code === "23503") {
    return `A tag está em uso e o banco ainda não permite excluí-la. ${RLS_HINT}`;
  }
  // 23514 = constraint de tamanho do nome
  if (error.code === "23514") {
    return "O nome da tag deve ter entre 1 e 64 caracteres.";
  }
  return `Não foi possível ${action} a tag. Tente novamente.`;
}

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

/** Evita nomes repetidos ignorando maiúsculas/minúsculas ("Vendas" x "vendas"). */
async function findTagWithSameName(
  supabase: SupabaseClient,
  name: string,
  ignoreId?: string,
) {
  const { data, error } = await supabase.from("tags").select("id, name");
  if (error) throw new Error(error.message);
  const normalized = name.toLocaleLowerCase("pt-BR");
  return (data ?? []).find(
    (tag) =>
      tag.id !== ignoreId &&
      tag.name.trim().toLocaleLowerCase("pt-BR") === normalized,
  );
}

function firstIssue(
  error: { issues: { message: string }[] },
  fallback: string,
) {
  return error.issues[0]?.message ?? fallback;
}

export async function createTag(inputRaw: unknown): Promise<ManageTagResult> {
  const parsed = createTagSchema.safeParse(inputRaw);
  if (!parsed.success) {
    return {
      status: "error",
      message: firstIssue(parsed.error, "Nome inválido."),
    };
  }

  const { name } = parsed.data;

  try {
    const supabase = await createClient();

    const duplicate = await findTagWithSameName(supabase, name);
    if (duplicate) {
      return {
        status: "error",
        message: `Já existe a tag “${duplicate.name}”.`,
      };
    }

    const { data, error } = await supabase
      .from("tags")
      .insert({ name })
      .select("id");

    if (error) {
      return { status: "error", message: friendlyDbError(error, "criar") };
    }
    if (!data?.length) {
      return {
        status: "error",
        message: `Criação bloqueada pelo banco (política RLS). ${RLS_HINT}`,
      };
    }

    return { status: "success" };
  } catch {
    return {
      status: "error",
      message: "Não foi possível criar a tag. Tente novamente.",
    };
  }
}

export async function renameTag(inputRaw: unknown): Promise<ManageTagResult> {
  const parsed = renameTagSchema.safeParse(inputRaw);
  if (!parsed.success) {
    return {
      status: "error",
      message: firstIssue(parsed.error, "Dados inválidos."),
    };
  }

  const { id, name } = parsed.data;

  try {
    const supabase = await createClient();

    const duplicate = await findTagWithSameName(supabase, name, id);
    if (duplicate) {
      return {
        status: "error",
        message: `Já existe a tag “${duplicate.name}”.`,
      };
    }

    const { data, error } = await supabase
      .from("tags")
      .update({ name })
      .eq("id", id)
      .select("id");

    if (error) {
      return { status: "error", message: friendlyDbError(error, "renomear") };
    }
    if (!data?.length) {
      return {
        status: "error",
        message: `Tag não encontrada ou edição bloqueada pelo banco (política RLS). ${RLS_HINT}`,
      };
    }

    return { status: "success" };
  } catch {
    return {
      status: "error",
      message: "Não foi possível renomear a tag. Tente novamente.",
    };
  }
}

export async function deleteTag(tagIdRaw: unknown): Promise<ManageTagResult> {
  const parsed = tagIdSchema.safeParse(tagIdRaw);
  if (!parsed.success) {
    return { status: "error", message: "Tag inválida." };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("tags")
      .delete()
      .eq("id", parsed.data)
      .select("id");

    if (error) {
      return { status: "error", message: friendlyDbError(error, "excluir") };
    }
    if (!data?.length) {
      return {
        status: "error",
        message: `Tag não encontrada ou exclusão bloqueada pelo banco (política RLS). ${RLS_HINT}`,
      };
    }

    return { status: "success" };
  } catch {
    return {
      status: "error",
      message: "Não foi possível excluir a tag. Tente novamente.",
    };
  }
}
