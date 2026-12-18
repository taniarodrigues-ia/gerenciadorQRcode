import { describe, expect, it } from "vitest";
import { matchImportHeader, tableToRecords } from "@/lib/links/import/columns";

describe("matchImportHeader", () => {
  it("reconhece título com ou sem acento e espaços", () => {
    expect(matchImportHeader("Título")).toBe("titulo");
    expect(matchImportHeader("titulo")).toBe("titulo");
    expect(matchImportHeader(" TITULO ")).toBe("titulo");
  });

  it("reconhece os cabeçalhos da exportação", () => {
    expect(matchImportHeader("Expira em")).toBe("expira");
    expect(matchImportHeader("expira")).toBe("expira");
    expect(matchImportHeader("Destino")).toBe("destino");
  });

  it("ignora colunas desconhecidas", () => {
    expect(matchImportHeader("Link curto")).toBeNull();
    expect(matchImportHeader("Status")).toBeNull();
    expect(matchImportHeader("Criado em")).toBeNull();
  });
});

describe("tableToRecords", () => {
  it("sem cabeçalho e com a opção, usa a ordem do modelo", () => {
    expect(
      tableToRecords([["Link 1", "link 1", "https://x.com"]], {
        allowHeaderless: true,
      }),
    ).toEqual({
      ok: true,
      headerless: true,
      records: [
        {
          line: 1,
          titulo: "Link 1",
          slug: "link 1",
          destino: "https://x.com",
          tags: "",
          expira: "",
        },
      ],
    });
  });

  it("sem cabeçalho e sem a opção, exige as colunas", () => {
    expect(tableToRecords([["Link 1", "link 1", "https://x.com"]])).toEqual({
      ok: false,
      message: "O arquivo precisa ter as colunas titulo e destino.",
    });
  });

  it("monta registros e descarta linhas vazias", () => {
    expect(
      tableToRecords([
        ["titulo", "destino"],
        ["A", "x.com"],
        ["", ""],
      ]),
    ).toEqual({
      ok: true,
      headerless: false,
      records: [
        {
          line: 2,
          titulo: "A",
          destino: "x.com",
          slug: "",
          tags: "",
          expira: "",
        },
      ],
    });
  });

  it("exige as colunas titulo e destino", () => {
    expect(tableToRecords([["titulo"], ["A"]])).toEqual({
      ok: false,
      message: "O arquivo precisa ter as colunas titulo e destino.",
    });
  });

  it("recusa arquivo vazio ou só com cabeçalho", () => {
    const message = "O arquivo não tem nenhuma linha para importar.";
    expect(tableToRecords([])).toEqual({ ok: false, message });
    expect(tableToRecords([["titulo", "destino"]])).toEqual({
      ok: false,
      message,
    });
  });

  it("recusa mais de 1000 linhas", () => {
    const rows = Array.from({ length: 1001 }, (_, i) => [`T${i}`, "x.com"]);
    expect(tableToRecords([["titulo", "destino"], ...rows])).toEqual({
      ok: false,
      message: "O arquivo tem 1001 linhas. O limite é 1000 por importação.",
    });
  });
});
