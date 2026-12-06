import { checkSlugAvailability } from "@/lib/slug-availability";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug") ?? "";

  if (!slug.trim()) {
    return NextResponse.json({
      data: null,
      error: { message: "Informe o slug." },
      meta: null,
    });
  }

  try {
    const result = await checkSlugAvailability(slug);

    if (result.status === "invalid") {
      return NextResponse.json({
        data: { available: false, reason: "invalid" as const },
        error: { message: result.message },
        meta: null,
      });
    }

    return NextResponse.json({
      data: {
        available: result.status === "available",
        reason: result.status,
      },
      error: null,
      meta: null,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Não foi possível verificar o slug.";
    return NextResponse.json(
      {
        data: null,
        error: { message },
        meta: null,
      },
      { status: 500 },
    );
  }
}
