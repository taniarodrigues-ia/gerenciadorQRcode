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
    .select("destination_url, expires_at")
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

  if (data.expires_at && new Date(data.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ error: "Este link expirou." }, { status: 410 });
  }

  return NextResponse.redirect(data.destination_url, { status: 302 });
}
