import { describe, expect, it } from "vitest";
import {
  collectNewTags,
  evaluateImportRows,
} from "@/lib/links/import/evaluate-rows";
import { tagMatchKey } from "@/lib/links/import/normalize";
import type { ImportLookup, ImportRow } from "@/lib/links/import/types";

const now = new Date(2026, 11, 18, 12, 0);

function row(partial: Partial<ImportRow> = {}): ImportRow {
  const line = partial.line ?? 2;
  return {
    id: `l${line}`,
    line,
    title: "Título",
    slug: "promo",
    originalSlug: "promo",
    destination: "exemplo.com",
    tags: [],
    expira: "",
    updateConfirmed: false,
    ignored: false,
    ...partial,
  };
}

const existing = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Antigo",
  destinationUrl: "https://antigo.com/",
  expiresAt: new Date(2026, 11, 1, 10, 0).toISOString(),
};

function lookup(partial: Partial<ImportLookup> = {}): ImportLookup {
  return { existingBySlug: {}, tags: [], ...partial };
}

const evaluateOne = (r: ImportRow, l: ImportLookup | null = lookup(), d = {}) =>
  evaluateImportRows([r], l, d, now)[0];

describe("evaluateImportRows", () => {
  it("linha válida vira novo", () => {
    const result = evaluateOne(row(), null);
    expect(result.status).toBe("new");
    expect(result.errors).toEqual([]);
    expect(result.existing).toBeNull();
  });

  it("exige título com até 120 caracteres", () => {
    expect(evaluateOne(row({ title: "" })).errors).toContain(
      "Informe o título.",
    );
    const long = evaluateOne(row({ title: "a".repeat(121) }));
    expect(long.status).toBe("error");
    expect(long.errors).toContain(
      "O título pode ter no máximo 120 caracteres.",
    );
  });

  it("valida o destino", () => {
    expect(evaluateOne(row({ destination: "não é url" })).errors).toContain(
      "Informe uma URL válida.",
    );
  });

  it("valida o slug", () => {
    expect(evaluateOne(row({ slug: "ab" })).errors).toContain(
      "O slug precisa ter pelo menos 3 caracteres.",
    );
  });

  it("marca slug repetido no arquivo a partir da segunda ocorrência", () => {
    const [first, second] = evaluateImportRows(
      [row({ line: 2 }), row({ line: 5 })],
      lookup(),
      {},
      now,
    );
    expect(first.status).toBe("new");
    expect(second.errors).toContain("Slug repetido no arquivo (linha 2).");
  });

  it("não conta linha ignorada como repetida", () => {
    const [, second] = evaluateImportRows(
      [row({ line: 2, ignored: true }), row({ line: 5 })],
      lookup(),
      {},
      now,
    );
    expect(second.status).toBe("new");
  });

  it("slug existente sem escolha fica em conflito; com Atualizar vira update", () => {
    const l = lookup({ existingBySlug: { promo: existing } });
    const conflict = evaluateOne(row(), l);
    expect(conflict.status).toBe("conflict");
    expect(conflict.existing).toEqual(existing);
    expect(evaluateOne(row({ updateConfirmed: true }), l).status).toBe(
      "update",
    );
  });

  it("linha ignorada fica ignorada mesmo com erros", () => {
    expect(evaluateOne(row({ title: "", ignored: true })).status).toBe(
      "ignored",
    );
  });

  it("data passada é erro em link novo", () => {
    expect(evaluateOne(row({ expira: "01/12/2026 10:00" })).errors).toContain(
      "A expiração precisa ser depois do momento atual.",
    );
  });

  it("data passada igual à atual é aceita na atualização; outra passada não", () => {
    const l = lookup({ existingBySlug: { promo: existing } });
    const same = evaluateOne(
      row({ updateConfirmed: true, expira: "01/12/2026 10:00" }),
      l,
    );
    expect(same.status).toBe("update");
    const other = evaluateOne(
      row({ updateConfirmed: true, expira: "02/12/2026 10:00" }),
      l,
    );
    expect(other.errors).toContain(
      "A expiração precisa ser depois do momento atual.",
    );
  });

  it("link expirado reimportado fica em conflito, não em erro", () => {
    const l = lookup({ existingBySlug: { promo: existing } });
    const result = evaluateOne(row({ expira: "01/12/2026 10:00" }), l);
    expect(result.status).toBe("conflict");
    expect(result.errors).toEqual([]);
  });

  it("título vazio em link existente mantém o atual (sem erro)", () => {
    const l = lookup({ existingBySlug: { promo: existing } });
    expect(
      evaluateOne(row({ title: "", updateConfirmed: true }), l).status,
    ).toBe("update");
  });

  it("data em formato errado", () => {
    expect(evaluateOne(row({ expira: "xx" })).errors).toContain(
      "Data inválida. Use dd/mm/aaaa hh:mm.",
    );
  });

  it("limita a 20 tags por link", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `t${i}`);
    expect(evaluateOne(row({ tags })).errors).toContain(
      "Use no máximo 20 tags por link.",
    );
  });

  it("casa tag existente ignorando acento e maiúsculas", () => {
    const result = evaluateOne(
      row({ tags: ["promocao"] }),
      lookup({ tags: [{ id: "t1", name: "Promoção" }] }),
    );
    expect(result.resolvedTags).toEqual([{ name: "Promoção", isNew: false }]);
  });

  it("tag nova desmarcada sai da linha; sem decisão fica como nova", () => {
    const desmarcada = evaluateOne(row({ tags: ["Natal"] }), lookup(), {
      [tagMatchKey("Natal")]: false,
    });
    expect(desmarcada.resolvedTags).toEqual([]);
    expect(evaluateOne(row({ tags: ["Natal"] })).resolvedTags).toEqual([
      { name: "Natal", isNew: true },
    ]);
  });
});

describe("collectNewTags", () => {
  it("agrupa tags novas ignorando maiúsculas e conta as linhas", () => {
    expect(
      collectNewTags(
        [row({ line: 2, tags: ["Natal"] }), row({ line: 3, tags: ["natal"] })],
        lookup(),
      ),
    ).toEqual([{ key: tagMatchKey("Natal"), name: "Natal", rowCount: 2 }]);
  });

  it("não lista tags existentes nem de linhas ignoradas", () => {
    expect(
      collectNewTags(
        [
          row({ tags: ["Vendas"] }),
          row({ line: 3, tags: ["X"], ignored: true }),
        ],
        lookup({ tags: [{ id: "t1", name: "vendas" }] }),
      ),
    ).toEqual([]);
  });
});
