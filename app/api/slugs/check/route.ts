import { checkSlugAvailability } from "@/lib/slug-availability";
import {
  consumeSlugCheckRateLimit,
  getClientIp,
} from "@/lib/slug-check-rate-limit";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const excludeLinkId =
    request.nextUrl.searchParams.get("excludeLinkId") ?? undefined;

  if (!slug.trim()) {
    return NextResponse.json({
      data: null,
      error: { message: "Informe o slug." },
      meta: null,
    });
  }

  const clientIp = getClientIp(request);
  const rate = consumeSlugCheckRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        data: null,
        error: {
          message: "Muitas verificações em pouco tempo. Aguarde um momento.",
        },
        meta: { retryAfterSec: rate.retryAfterSec },
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSec),
        },
      },
    );
  }

  try {
    const result = await checkSlugAvailability(slug, { excludeLinkId });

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
      meta: { cached: false },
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
