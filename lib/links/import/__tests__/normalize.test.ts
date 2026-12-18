import { describe, expect, it } from "vitest";
import {
  normalizeImportSlug,
  parseImportExpiry,
  recordsToImportRows,
  splitImportTags,
  tagMatchKey,
} from "@/lib/links/import/normalize";

describe("normalizeImportSlug", () => {
  it("coloca em minúsculas, troca espaço por hífen e tira acentos", () => {
    expect(normalizeImportSlug("Link 1")).toBe("link-1");
    expect(normalizeImportSlug("Promoção Verão")).toBe("promocao-verao");
  });

  it("limpa sublinhados, hífens repetidos e caracteres inválidos", () => {
    expect(normalizeImportSlug("  a__b--c  ")).toBe("a-b-c");
    expect(normalizeImportSlug("Olá!! Mundo?")).toBe("ola-mundo");
    expect(normalizeImportSlug("--x--")).toBe("x");
  });

  it("corta em 32 caracteres", () => {
    expect(normalizeImportSlug("a".repeat(40))).toHaveLength(32);
  });
});

describe("tagMatchKey", () => {
  it("ignora maiúsculas, acentos e espaços nas pontas", () => {
    expect(tagMatchKey("PROMOÇÃO ")).toBe(tagMatchKey("promocao"));
  });
});

describe("splitImportTags", () => {
  it("separa por vírgula e remove repetidas e vazias", () => {
    expect(splitImportTags("Vendas, Promoção, vendas,")).toEqual([
      "Vendas",
      "Promoção",
    ]);
    expect(splitImportTags("")).toEqual([]);
  });
});

describe("parseImportExpiry", () => {
  it("vazio e Sem expiração", () => {
    expect(parseImportExpiry("")).toEqual({ kind: "empty" });
    expect(parseImportExpiry("Sem expiração")).toEqual({ kind: "none" });
    expect(parseImportExpiry("sem expiracao")).toEqual({ kind: "none" });
  });

  it("lê dd/mm/aaaa hh:mm no fuso local, com ou sem vírgula", () => {
    const iso = new Date(2026, 11, 31, 18, 0).toISOString();
    expect(parseImportExpiry("31/12/2026 18:00")).toEqual({
      kind: "date",
      iso,
    });
    expect(parseImportExpiry("31/12/2026, 18:00")).toEqual({
      kind: "date",
      iso,
    });
  });

  it("data sem hora vale até 23:59 do dia", () => {
    expect(parseImportExpiry("14/01/2027")).toEqual({
      kind: "date",
      iso: new Date(2027, 0, 14, 23, 59).toISOString(),
    });
  });

  it("recusa datas inválidas ou em outro formato", () => {
    expect(parseImportExpiry("31/02/2026 10:00")).toEqual({ kind: "invalid" });
    expect(parseImportExpiry("2026-12-31")).toEqual({ kind: "invalid" });
    expect(parseImportExpiry("31/12/2026 25:00")).toEqual({ kind: "invalid" });
  });
});

describe("recordsToImportRows", () => {
  it("gera o slug a partir do título quando vazio", () => {
    const [row] = recordsToImportRows([
      {
        line: 2,
        titulo: "Sem slug aqui",
        slug: "",
        destino: "x.com",
        tags: "",
        expira: "",
      },
    ]);
    expect(row.slug).toBe("sem-slug-aqui");
    expect(row.originalSlug).toBe("");
    expect(row.id).toBe("l2");
    expect(row.ignored).toBe(false);
    expect(row.updateConfirmed).toBe(false);
  });

  it("normaliza o slug e guarda o original", () => {
    const [row] = recordsToImportRows([
      {
        line: 3,
        titulo: "T",
        slug: "Link 1",
        destino: "x.com",
        tags: "A, b",
        expira: "",
      },
    ]);
    expect(row.slug).toBe("link-1");
    expect(row.originalSlug).toBe("Link 1");
    expect(row.tags).toEqual(["A", "b"]);
  });
});
