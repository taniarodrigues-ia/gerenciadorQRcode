import { getCachedSlugCheck, setCachedSlugCheck } from "@/lib/slug-check-cache";
import { createClient } from "@/lib/supabase/server";
import { customSlugSchema } from "@/lib/validations/link";

export type SlugAvailabilityResult =
  | { status: "available" }
  | { status: "taken" }
  | { status: "invalid"; message: string };

export async function checkSlugAvailability(
  slug: string,
  options?: { excludeLinkId?: string },
): Promise<SlugAvailabilityResult> {
  const parsed = customSlugSchema.safeParse(slug);
  if (!parsed.success) {
    return {
      status: "invalid",
      message: parsed.error.issues[0]?.message ?? "Slug inválido.",
    };
  }

  const cached = getCachedSlugCheck(parsed.data);
  if (cached) {
    return cached;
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

  const takenByOther =
    data != null &&
    (!options?.excludeLinkId || data.id !== options.excludeLinkId);

  const result = takenByOther
    ? ({ status: "taken" } as const)
    : ({ status: "available" } as const);

  setCachedSlugCheck(parsed.data, result);
  return result;
}
