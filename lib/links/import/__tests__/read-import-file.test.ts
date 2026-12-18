import { describe, expect, it } from "vitest";
import writeXlsxFile from "write-excel-file/node";
import { readImportFile } from "@/lib/links/import/read-import-file";

describe("readImportFile", () => {
  it("lê um .xlsx com data real e número sem deslocar o horário", async () => {
    const buffer = await writeXlsxFile(
      [
        [
          { value: "titulo" },
          { value: "slug" },
          { value: "destino" },
          { value: "expira" },
        ],
        [
          { value: "Promo" },
          { value: 123 },
          { value: "exemplo.com" },
          {
            value: new Date(Date.UTC(2026, 11, 31, 18, 0)),
            type: Date,
            format: "dd/mm/yyyy hh:mm",
          },
        ],
      ],
      {},
    ).toBuffer();
    const file = new File([new Uint8Array(buffer)], "links.xlsx");

    expect(await readImportFile(file)).toEqual({
      ok: true,
      headerless: false,
      records: [
        {
          line: 2,
          titulo: "Promo",
          slug: "123",
          destino: "exemplo.com",
          tags: "",
          expira: "31/12/2026 18:00",
        },
      ],
    });
  });

  it("recusa outras extensões", async () => {
    expect(await readImportFile(new File(["x"], "links.pdf"))).toEqual({
      ok: false,
      message: "Use um arquivo .csv ou .xlsx.",
    });
  });

  it("lê CSV em Windows-1252", async () => {
    const bytes = Uint8Array.from([
      ...new TextEncoder().encode("titulo;destino;tags\r\nA;x.com;Promo"),
      0xe7,
      0xe3,
      0x6f,
    ]);
    const result = await readImportFile(new File([bytes], "links.csv"));
    expect(result.ok && result.records[0].tags).toBe("Promoção");
  });
});
