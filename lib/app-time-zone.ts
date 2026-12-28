/**
 * Fuso único do app. O servidor da Vercel roda em UTC e o navegador no fuso da
 * pessoa: sem fixar o fuso, a mesma data aparece com horas diferentes.
 */
export const APP_TIME_ZONE = "America/Sao_Paulo";

/** Brasília não tem horário de verão desde 2019. */
const APP_UTC_OFFSET = "-03:00";

const HAS_OFFSET = /(?:Z|[+-]\d{2}:\d{2})$/i;

const pad = (value: number) => String(value).padStart(2, "0");

/** Lê data e hora; sem fuso no texto ("2026-12-31T18:00"), vale o de Brasília. */
export function parseAppDateTime(value: string): Date {
  return new Date(HAS_OFFSET.test(value) ? value : `${value}${APP_UTC_OFFSET}`);
}

/**
 * Data cujos getters locais (getHours, getDate…) devolvem o relógio de
 * Brasília. Só para preencher calendário e seletores, nunca para salvar.
 */
export function toAppWallClock(instant: Date): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return new Date(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
  );
}

/** Dia escolhido no calendário + hora e minuto de Brasília → instante real. */
export function fromAppWallClock(
  day: Date,
  hour: number,
  minute: number,
): Date {
  const date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
  return parseAppDateTime(`${date}T${pad(hour)}:${pad(minute)}`);
}
