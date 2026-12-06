export type CreatedAtDayRangeUtc = {
  start: string;
  end: string;
};

/** Limites do dia civil no horário de Brasília (UTC−3), em ISO UTC. */
export function brazilDayRangeUtc(
  year: number,
  month: number,
  day: number,
): CreatedAtDayRangeUtc | null {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  const probe = new Date(Date.UTC(year, month - 1, day, 15, 0, 0, 0));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }

  const start = new Date(Date.UTC(year, month - 1, day, 3, 0, 0, 0));
  const end = new Date(Date.UTC(year, month - 1, day + 1, 2, 59, 59, 999));

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

function parseBrazilDateToken(token: string): CreatedAtDayRangeUtc | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(token.trim());
  if (!match) return null;

  const day = Number.parseInt(match[1]!, 10);
  const month = Number.parseInt(match[2]!, 10);
  const year = Number.parseInt(match[3]!, 10);

  return brazilDayRangeUtc(year, month, day);
}

/**
 * Extrai intervalos de dia a partir de padrões como 06/12/2026 ou 06/12/2026, 10:55.
 */
export function extractCreatedAtDayRanges(
  rawQuery: string,
): CreatedAtDayRangeUtc[] {
  const ranges: CreatedAtDayRangeUtc[] = [];
  const seen = new Set<string>();

  const pattern = /\b(\d{1,2}\/\d{1,2}\/\d{4})\b/g;
  for (const match of rawQuery.matchAll(pattern)) {
    const token = match[1];
    if (!token) continue;

    const range = parseBrazilDateToken(token);
    if (!range) continue;

    const key = `${range.start}|${range.end}`;
    if (seen.has(key)) continue;
    seen.add(key);
    ranges.push(range);
  }

  return ranges;
}

export function postgrestCreatedAtDayClause(
  range: CreatedAtDayRangeUtc,
): string {
  return `and(created_at.gte.${range.start},created_at.lte.${range.end})`;
}
