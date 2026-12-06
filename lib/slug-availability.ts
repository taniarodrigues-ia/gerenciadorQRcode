import { createClient } from "@/lib/supabase/server";
import { customSlugSchema } from "@/lib/validations/link";

export type SlugAvailabilityResult =
  | { status: "available" }
  | { status: "taken" }
  | { status: "invalid"; message: string };

export async function checkSlugAvailability(
  slug: string,
): Promise<SlugAvailabilityResult> {
  const parsed = customSlugSchema.safeParse(slug);
  if (!parsed.success) {
    return {
      status: "invalid",
      message: parsed.error.issues[0]?.message ?? "Slug inválido.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("links")
    .select("id")
    .eq("slug", parsed.data)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? { status: "taken" } : { status: "available" };
}
