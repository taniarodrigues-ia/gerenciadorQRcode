import { NextRequest, NextResponse } from "next/server";
import {
  LINKS_EXPORT_MAX_ROWS,
  isLinksExportFormat,
  normalizeLinksExportColumns,
} from "@/lib/links/export-columns";
import {
  buildLinksCsv,
  buildLinksXlsx,
  resolveExportTimeZone,
} from "@/lib/links/export-links-file";
import {
  LinksExportTooLargeError,
  listLinksForExport,
} from "@/lib/links/list-links";
import { parseTagFilterParams } from "@/lib/links/parse-tag-filter";
import { getShortLinkPrefix } from "@/lib/utils";

const MAX_QUERY_LENGTH = 200;

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: { message } }, { status });
}

/**
 * Exporta os links filtrados (mesma busca `q` e tags `tag` da página Links)
 * em `formato=xlsx|csv`, só com as colunas pedidas em `coluna`.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const format = params.get("formato");
  if (!isLinksExportFormat(format)) {
    return errorResponse("Formato inválido: use xlsx ou csv.", 400);
  }

  const columns = normalizeLinksExportColumns(params.getAll("coluna"));
  if (columns.length === 0) {
    return errorResponse("Escolha ao menos uma coluna.", 400);
  }

  const q = (params.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  const tagIds = parseTagFilterParams(params.getAll("tag"));

  try {
    const links = await listLinksForExport({
      q,
      tagIds,
      maxRows: LINKS_EXPORT_MAX_ROWS,
    });
    const context = {
      shortLinkPrefix: getShortLinkPrefix(),
      timeZone: resolveExportTimeZone(params.get("fuso")),
      now: Date.now(),
    };
    const day = new Date().toISOString().slice(0, 10);
    const fileName = `links-qr-${day}.${format}`;
    const headers = {
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
      "X-Export-Count": String(links.length),
    };

    if (format === "csv") {
      return new NextResponse(buildLinksCsv(links, columns, context), {
        headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" },
      });
    }

    const buffer = await buildLinksXlsx(links, columns, context);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        ...headers,
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  } catch (err) {
    if (err instanceof LinksExportTooLargeError) {
      return errorResponse(err.message, 413);
    }
    const message =
      err instanceof Error ? err.message : "Não foi possível exportar.";
    return errorResponse(message, 500);
  }
}
