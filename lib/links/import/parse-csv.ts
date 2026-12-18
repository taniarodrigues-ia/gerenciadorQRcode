const PT_ACCENTS = /[áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ]/g;

/**
 * Lê os bytes como UTF-8. Se não forem UTF-8 válido, tenta Windows-1252
 * (Excel no Windows) e MacRoman (Excel para Mac) e fica com o que tiver
 * mais letras acentuadas do português.
 */
export function decodeCsvBytes(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    const windows = new TextDecoder("windows-1252").decode(bytes);
    const mac = new TextDecoder("macintosh").decode(bytes);
    const score = (text: string) => text.match(PT_ACCENTS)?.length ?? 0;
    return score(mac) > score(windows) ? mac : windows;
  }
}

type Delimiter = "\t" | ";" | ",";

function detectDelimiter(text: string): Delimiter {
  let tabs = 0;
  let semicolons = 0;
  let commas = 0;
  let inQuotes = false;
  let atCellStart = true;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') i += 1;
        else inQuotes = false;
      }
      continue;
    }
    if (char === "\n" || char === "\r") break;
    if (char === '"' && atCellStart) {
      inQuotes = true;
      atCellStart = false;
      continue;
    }
    atCellStart = char === "\t" || char === ";" || char === ",";
    if (char === "\t") tabs += 1;
    else if (char === ";") semicolons += 1;
    else if (char === ",") commas += 1;
  }
  if (tabs > 0 && tabs >= semicolons && tabs >= commas) return "\t";
  return semicolons >= commas && semicolons > 0 ? ";" : ",";
}

/**
 * Parser de CSV (RFC 4180) com detecção de tabulação, `;` ou `,` pela 1ª linha.
 * Aspas só abrem um bloco no começo da célula (`TV 5" promo` fica como está).
 */
export function parseCsv(
  input: string,
  options: { delimiter?: Delimiter } = {},
): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const delimiter = options.delimiter ?? detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  let atCellStart = true;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"' && atCellStart) {
      inQuotes = true;
      atCellStart = false;
    } else if (char === delimiter) {
      row.push(cell);
      cell = "";
      atCellStart = true;
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      atCellStart = true;
    } else {
      cell += char;
      atCellStart = false;
    }
  }

  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
