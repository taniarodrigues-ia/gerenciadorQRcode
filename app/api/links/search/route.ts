import { NextRequest, NextResponse } from "next/server";
import { listLinksPage } from "@/lib/links/list-links";
import { getShortLinkPrefix } from "@/lib/utils";

/** Quantidade de links mostrados na busca universal (Cmd/Ctrl + K). */
const SPOTLIGHT_RESULT_LIMIT = 8;
const MAX_QUERY_LENGTH = 200;

export type SpotlightLinkResult = {
  id: string;
  slug: string;
  title: string | null;
  destinationUrl: string;
  shortUrl: string;
  expiresAt: string | null;
  tags: { id: string; name: string }[];
};

export type SpotlightSearchResponse = {
  data: { items: SpotlightLinkResult[]; totalCount: number } | null;
  error: { message: string } | null;
};

/**
 * Busca universal: usa o mesmo motor da página Links (`listLinksPage`),
 * que procura por título, slug, destino, tags, data de criação e “sem expiração”.
 * Sem termo, devolve os links mais recentes.
 */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "")
    .trim()
    .slice(0, MAX_QUERY_LENGTH);

  try {
    const result = await listLinksPage({
      page: 1,
      pageSize: SPOTLIGHT_RESULT_LIMIT,
      q,
    });
    const prefix = getShortLinkPrefix();

    return NextResponse.json<SpotlightSearchResponse>({
      data: {
        totalCount: result.totalCount,
        items: result.items.map((link) => ({
          id: link.id,
          slug: link.slug,
          title: link.title,
          destinationUrl: link.destinationUrl,
          shortUrl: `${prefix}${link.slug}`,
          expiresAt: link.expiresAt,
          tags: link.tags,
        })),
      },
      error: null,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Não foi possível buscar os links.";
    return NextResponse.json<SpotlightSearchResponse>(
      { data: null, error: { message } },
      { status: 500 },
    );
  }
}
