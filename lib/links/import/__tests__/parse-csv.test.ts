import { describe, expect, it } from "vitest";
import { decodeCsvBytes, parseCsv } from "@/lib/links/import/parse-csv";

describe("parseCsv", () => {
  it("separa por ponto e vírgula com CRLF", () => {
    expect(parseCsv("a;b\r\n1;2\r\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("detecta vírgula pelo cabeçalho", () => {
    expect(parseCsv("a,b\n1,2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("mantém vírgula dentro de aspas numa célula só", () => {
    expect(parseCsv('t;tags\nX;"Vendas, Promoção"\n')).toEqual([
      ["t", "tags"],
      ["X", "Vendas, Promoção"],
    ]);
  });

  it("aceita quebra de linha e separador dentro de aspas", () => {
    expect(parseCsv('t;d\n"linha\nquebrada";"a;b"')).toEqual([
      ["t", "d"],
      ["linha\nquebrada", "a;b"],
    ]);
  });

  it("converte aspas duplas escapadas", () => {
    expect(parseCsv('t\n"diz ""oi"""')).toEqual([["t"], ['diz "oi"']]);
  });

  it("detecta tabulação (dados copiados de planilha)", () => {
    expect(parseCsv("a\tb\n1\t2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("mantém vírgula dentro da célula quando o separador é tabulação", () => {
    expect(parseCsv("t\ttags\nX\tVendas, Promoção")[1]).toEqual([
      "X",
      "Vendas, Promoção",
    ]);
  });

  it("remove o BOM inicial", () => {
    expect(parseCsv("﻿titulo;slug")[0][0]).toBe("titulo");
  });
});

describe("decodeCsvBytes", () => {
  it("lê UTF-8", () => {
    expect(decodeCsvBytes(new TextEncoder().encode("Promoção"))).toBe(
      "Promoção",
    );
  });

  it("reconhece MacRoman (CSV do Excel para Mac)", () => {
    // "Promoção" em MacRoman: ç = 0x8D, ã = 0x8B
    expect(
      decodeCsvBytes(
        Uint8Array.from([0x50, 0x72, 0x6f, 0x6d, 0x6f, 0x8d, 0x8b, 0x6f]),
      ),
    ).toBe("Promoção");
  });

  it("cai para Windows-1252 quando não é UTF-8 válido", () => {
    expect(
      decodeCsvBytes(
        Uint8Array.from([0x50, 0x72, 0x6f, 0x6d, 0x6f, 0xe7, 0xe3, 0x6f]),
      ),
    ).toBe("Promoção");
  });
});
