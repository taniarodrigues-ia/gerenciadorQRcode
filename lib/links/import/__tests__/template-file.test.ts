import { describe, expect, it } from "vitest";
import { tableToRecords } from "@/lib/links/import/columns";
import { parseCsv } from "@/lib/links/import/parse-csv";
import {
  buildImportTemplateCsv,
  buildImportTemplateXlsx,
} from "@/lib/links/import/template-file";

describe("modelo de importação", () => {
  it("CSV tem as colunas e a linha de exemplo", () => {
    expect(buildImportTemplateCsv()).toBe(
      "﻿titulo;slug;destino;tags;expira\r\nLink de exemplo;link-exemplo;https://exemplo.com;Marketing;31/12/2030 18:00\r\n",
    );
  });

  it("CSV do modelo é lido de volta como um registro", () => {
    const result = tableToRecords(parseCsv(buildImportTemplateCsv()));
    expect(result.ok && result.records).toEqual([
      {
        line: 2,
        titulo: "Link de exemplo",
        slug: "link-exemplo",
        destino: "https://exemplo.com",
        tags: "Marketing",
        expira: "31/12/2030 18:00",
      },
    ]);
  });

  it("gera um xlsx (zip)", async () => {
    const buffer = await buildImportTemplateXlsx();
    expect(buffer.subarray(0, 2).toString()).toBe("PK");
  });
});
