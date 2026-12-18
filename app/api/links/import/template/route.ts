import { NextRequest, NextResponse } from "next/server";
import {
  buildImportTemplateCsv,
  buildImportTemplateXlsx,
} from "@/lib/links/import/template-file";

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function headersFor(extension: "csv" | "xlsx") {
  return {
    "Content-Disposition": `attachment; filename="modelo-importacao-links.${extension}"`,
    "Cache-Control": "no-store",
  };
}

/** Modelo para importação: `?formato=csv` ou `?formato=xlsx`. */
export async function GET(request: NextRequest) {
  const formato = request.nextUrl.searchParams.get("formato");

  if (formato === "csv") {
    return new NextResponse(buildImportTemplateCsv(), {
      headers: {
        ...headersFor("csv"),
        "Content-Type": "text/csv; charset=utf-8",
      },
    });
  }

  if (formato === "xlsx") {
    const buffer = await buildImportTemplateXlsx();
    return new NextResponse(new Uint8Array(buffer), {
      headers: { ...headersFor("xlsx"), "Content-Type": XLSX_MIME },
    });
  }

  return NextResponse.json(
    { error: { message: "Formato inválido: use csv ou xlsx." } },
    { status: 400 },
  );
}
