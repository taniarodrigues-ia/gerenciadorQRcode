import { describe, expect, it } from "vitest";
import { resolvePublicRedirectTarget } from "@/lib/links/public-redirect";

const baseUrl = "https://app.test";
const future = new Date(2030, 0, 1).toISOString();
const past = new Date(2020, 0, 1).toISOString();

describe("resolvePublicRedirectTarget", () => {
  it("envia ao destino quando ativo e sem expiração", () => {
    expect(
      resolvePublicRedirectTarget(
        {
          destination_url: "https://destino.com",
          expires_at: null,
          is_active: true,
          inactive_destination_url: null,
        },
        { baseUrl },
      ),
    ).toEqual({ kind: "destination", url: "https://destino.com" });
  });

  it("prioriza inativo antes da expiração", () => {
    expect(
      resolvePublicRedirectTarget(
        {
          destination_url: "https://destino.com",
          expires_at: past,
          is_active: false,
          inactive_destination_url: "https://pausa.com",
        },
        { baseUrl, now: Date.now() },
      ),
    ).toEqual({ kind: "inactive", url: "https://pausa.com" });
  });

  it("usa página padrão quando inativo sem URL dedicada", () => {
    expect(
      resolvePublicRedirectTarget(
        {
          destination_url: "https://destino.com",
          expires_at: null,
          is_active: false,
          inactive_destination_url: null,
        },
        { baseUrl },
      ),
    ).toEqual({ kind: "inactive", url: `${baseUrl}/link-inativo` });
  });

  it("redireciona para página de expirado quando passou da data", () => {
    expect(
      resolvePublicRedirectTarget(
        {
          destination_url: "https://destino.com",
          expires_at: past,
          is_active: true,
          inactive_destination_url: null,
        },
        { baseUrl, now: new Date(2026, 5, 1).getTime() },
      ),
    ).toEqual({ kind: "expired", url: `${baseUrl}/link-expirado` });
  });

  it("aceita expiração futura e vai ao destino", () => {
    expect(
      resolvePublicRedirectTarget(
        {
          destination_url: "https://destino.com",
          expires_at: future,
          is_active: true,
          inactive_destination_url: null,
        },
        { baseUrl, now: new Date(2026, 5, 1).getTime() },
      ),
    ).toEqual({ kind: "destination", url: "https://destino.com" });
  });
});
