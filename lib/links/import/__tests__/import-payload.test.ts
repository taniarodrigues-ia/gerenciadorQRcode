import { describe, expect, it } from "vitest";
import {
  buildImportPayload,
  importLinksInputSchema,
} from "@/lib/links/import/import-payload";
import { parseImportExpiry } from "@/lib/links/import/normalize";
import type { EvaluatedImportRow } from "@/lib/links/import/types";

const linkId = "11111111-1111-4111-8111-111111111111";

function evaluated(
  partial: Partial<EvaluatedImportRow> = {},
): EvaluatedImportRow {
  const expira = partial.expira ?? "";
  return {
    id: "l2",
    line: 2,
    title: "Título",
    slug: "promo",
    originalSlug: "promo",
    destination: "exemplo.com",
    tags: [],
    expira,
    updateConfirmed: false,
    ignored: false,
    status: "new",
    errors: [],
    existing: null,
    resolvedTags: [],
    expiry: parseImportExpiry(expira),
    ...partial,
  };
}

const existing = {
  id: linkId,
  title: "Antigo",
  destinationUrl: "https://antigo.com/",
  expiresAt: null,
};

describe("buildImportPayload", () => {
  it("update com células vazias mantém tags e expiração", () => {
    const { rows } = buildImportPayload([
      evaluated({ status: "update", existing, updateConfirmed: true }),
    ]);
    expect(rows[0]).toMatchObject({
      mode: "update",
      linkId,
      tags: null,
      expiry: { kind: "keep" },
    });
  });

  it("update cujas tags novas foram todas desmarcadas mantém as atuais", () => {
    const { rows } = buildImportPayload([
      evaluated({
        status: "update",
        existing,
        tags: ["Natal"],
        resolvedTags: [],
      }),
    ]);
    expect(rows[0].tags).toBeNull();
  });

  it("update com título vazio mantém o título atual", () => {
    const { rows } = buildImportPayload([
      evaluated({ status: "update", existing, title: "  " }),
    ]);
    expect(rows[0].title).toBeNull();
  });

  it("novo com células vazias fica sem tags e sem expiração; destino normalizado", () => {
    const { rows } = buildImportPayload([evaluated()]);
    expect(rows[0]).toMatchObject({
      mode: "create",
      tags: [],
      expiry: { kind: "none" },
      destination: "https://exemplo.com/",
    });
    expect(rows[0].linkId).toBeUndefined();
  });

  it("Sem expiração remove a data também na atualização", () => {
    const { rows } = buildImportPayload([
      evaluated({ status: "update", existing, expira: "Sem expiração" }),
    ]);
    expect(rows[0].expiry).toEqual({ kind: "none" });
  });

  it("leva tags resolvidas e a data", () => {
    const { rows } = buildImportPayload([
      evaluated({
        expira: "31/12/2026 18:00",
        resolvedTags: [{ name: "Vendas", isNew: false }],
      }),
    ]);
    expect(rows[0].tags).toEqual(["Vendas"]);
    expect(rows[0].expiry).toEqual({
      kind: "date",
      iso: new Date(2026, 11, 31, 18, 0).toISOString(),
    });
  });

  it("só envia linhas novas e de atualização", () => {
    const { rows } = buildImportPayload([
      evaluated({ status: "conflict" }),
      evaluated({ status: "error" }),
      evaluated({ status: "ignored" }),
    ]);
    expect(rows).toEqual([]);
  });

  it("junta tags novas iguais ignorando maiúsculas", () => {
    const payload = buildImportPayload([
      evaluated({ resolvedTags: [{ name: "Natal", isNew: true }] }),
      evaluated({
        line: 3,
        slug: "outro",
        resolvedTags: [{ name: "natal", isNew: true }],
      }),
    ]);
    expect(payload.createTags).toEqual(["Natal"]);
  });
});

describe("importLinksInputSchema", () => {
  const validRow = {
    line: 2,
    mode: "create",
    title: "T",
    slug: "promo",
    destination: "https://x.com/",
    tags: [],
    expiry: { kind: "none" },
  };

  it("recusa importação sem linhas", () => {
    expect(
      importLinksInputSchema.safeParse({ createTags: [], rows: [] }).success,
    ).toBe(false);
  });

  it("recusa update sem linkId", () => {
    expect(
      importLinksInputSchema.safeParse({
        createTags: [],
        rows: [{ ...validRow, mode: "update" }],
      }).success,
    ).toBe(false);
  });

  it("aceita linha válida", () => {
    expect(
      importLinksInputSchema.safeParse({ createTags: [], rows: [validRow] })
        .success,
    ).toBe(true);
  });
});
