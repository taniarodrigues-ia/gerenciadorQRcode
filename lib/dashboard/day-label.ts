const ptDayFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

/** "2026-12-05" → "05 de dez." (dia em UTC, igual aos gráficos). */
export function formatDayLabel(isoDay: string): string {
  const [year, month, day] = isoDay.split("-").map(Number);
  return ptDayFormatter.format(new Date(Date.UTC(year, month - 1, day)));
}

const ptMonthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});

/** "2026-12-01" → "dez/26". */
export function formatMonthLabel(isoDay: string): string {
  const [year, month] = isoDay.split("-").map(Number);
  const name = ptMonthFormatter
    .format(new Date(Date.UTC(year, month - 1, 1)))
    .replace(".", "");
  return `${name}/${String(year).slice(2)}`;
}
