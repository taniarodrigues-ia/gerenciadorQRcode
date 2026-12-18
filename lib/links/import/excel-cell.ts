const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Converte uma célula lida pelo read-excel-file em texto.
 * Datas chegam com o horário de parede gravado como UTC, por isso os getters UTC.
 */
export function excelCellToText(cell: unknown): string {
  if (cell == null) return "";
  if (cell instanceof Date) {
    if (Number.isNaN(cell.getTime())) return "";
    return `${pad(cell.getUTCDate())}/${pad(cell.getUTCMonth() + 1)}/${cell.getUTCFullYear()} ${pad(cell.getUTCHours())}:${pad(cell.getUTCMinutes())}`;
  }
  return String(cell).trim();
}
