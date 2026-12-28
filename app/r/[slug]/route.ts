import { resolvePublicRedirectTarget } from "@/lib/links/public-redirect";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  context: RouteContext<"/r/[slug]">,
) {
  const { slug } = await context.params;

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    slug.length < 3 ||
    slug.length > 32
  ) {
    return NextResponse.json({ error: "Código inválido." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("links")
    .select(
      "destination_url, expires_at, is_active, inactive_destination_url, expired_destination_url",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json(
      { error: "Link não encontrado." },
      { status: 404 },
    );
  }

  const isActive = data.is_active ?? true;
  await supabase.rpc("increment_link_click", { p_slug: slug });

  const target = resolvePublicRedirectTarget({
    destination_url: data.destination_url,
    expires_at: data.expires_at,
    is_active: isActive,
    inactive_destination_url: data.inactive_destination_url ?? null,
    expired_destination_url: data.expired_destination_url ?? null,
  });

  return NextResponse.redirect(target.url, { status: 302 });
}
