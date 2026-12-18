import { describe, expect, it } from "vitest";
import { readPastedText } from "@/lib/links/import/read-pasted-text";

describe("readPastedText", () => {
  it("lê o exemplo copiado da planilha (tabulação, CRLF, linha final vazia)", () => {
    const text =
      "titulo\tslug\tdestino\ttags\texpira\r\n" +
      "Link 1\tlink 1\thttps://exemplo.com/pesquisa/3400\tImportação\t14/01/2027\r\n" +
      "Link 2\tlink 2\thttps://exemplo.com/pesquisa/4600\tImportação\t15/11/2026\r\n" +
      "Link 3\tlink 3\thttps://exemplo.com/pesquisa/1000\tImportação\t15/11/2026\r\n";
    const result = readPastedText(text);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.headerless).toBe(false);
    expect(result.records.map((r) => r.line)).toEqual([2, 3, 4]);
    expect(result.records[0]).toEqual({
      line: 2,
      titulo: "Link 1",
      slug: "link 1",
      destino: "https://exemplo.com/pesquisa/3400",
      tags: "Importação",
      expira: "14/01/2027",
    });
  });

  it("aceita linhas sem cabeçalho na ordem do modelo", () => {
    const result = readPastedText("Link 1\tlink 1\thttps://x.com\n");
    expect(result.ok && result.headerless).toBe(true);
  });

  it("sem cabeçalho e com menos de 3 colunas, pede o cabeçalho", () => {
    expect(readPastedText("só uma coluna\noutra linha")).toEqual({
      ok: false,
      message:
        "Não reconheci as colunas. Copie também o cabeçalho (titulo, slug, destino, tags, expira).",
    });
  });

  it("sem cabeçalho, usa tabulação mesmo com muitas vírgulas na linha", () => {
    const result = readPastedText(
      "Promo\tpromo\thttps://x.com/?ids=1,2,3\ta, b, c, d, e\t\n",
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.records[0].destino).toBe("https://x.com/?ids=1,2,3");
    expect(result.records[0].tags).toBe("a, b, c, d, e");
  });

  it("aspas no meio da célula não engolem o resto do texto", () => {
    const result = readPastedText(
      'titulo\tslug\tdestino\nTV 5" promo\ttv-5\thttps://x.com\nOutro\toutro\thttps://y.com\n',
    );
    expect(result.ok && result.records.map((r) => r.titulo)).toEqual([
      'TV 5" promo',
      "Outro",
    ]);
  });

  it("recusa texto vazio", () => {
    expect(readPastedText("   \n ")).toEqual({
      ok: false,
      message: "Cole as linhas da planilha antes de continuar.",
    });
  });
});
