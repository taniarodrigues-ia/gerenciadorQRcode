import { describe, expect, it } from "vitest";
import { excelCellToText } from "@/lib/links/import/excel-cell";

describe("excelCellToText", () => {
  it("formata data do Excel (horário de parede em UTC) como dd/mm/aaaa hh:mm", () => {
    expect(excelCellToText(new Date(Date.UTC(2026, 11, 31, 18, 0)))).toBe(
      "31/12/2026 18:00",
    );
  });

  it("converte número, booleano e vazio", () => {
    expect(excelCellToText(123)).toBe("123");
    expect(excelCellToText(null)).toBe("");
    expect(excelCellToText(undefined)).toBe("");
    expect(excelCellToText(true)).toBe("true");
  });

  it("apara texto", () => {
    expect(excelCellToText("  a ")).toBe("a");
  });
});
