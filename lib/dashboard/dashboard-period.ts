import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

/** Os dias de cadastro do dashboard são contados em UTC (consulta e gráficos). */
const DASHBOARD_TIME_ZONE = "UTC";

/** Teto do intervalo vindo da URL, para a consulta não crescer sem fim. */
const MAX_PERIOD_DAYS = 3660;

const DAY_MS = 86_400_000;

export const DASHBOARD_PERIOD_PRESET_IDS = [
  "ano_passado",
  "mes_passado",
  "ultimos_30_dias",
  "ultimos_15_dias",
  "ultimos_7_dias",
  "ontem",
  "hoje",
] as const;

export type DashboardPeriodPresetId =
  (typeof DASHBOARD_PERIOD_PRESET_IDS)[number];

export const DASHBOARD_PERIOD_PRESETS: {
  id: DashboardPeriodPresetId;
  label: string;
}[] = [
  { id: "ano_passado", label: "Ano passado" },
  { id: "mes_passado", label: "Mês passado" },
  { id: "ultimos_30_dias", label: "Últimos 30 dias" },
  { id: "ultimos_15_dias", label: "Últimos 15 dias" },
  { id: "ultimos_7_dias", label: "Últimos 7 dias" },
  { id: "ontem", label: "Ontem" },
  { id: "hoje", label: "Hoje" },
];

type Ymd = { year: number; month: number; day: number };

export type DashboardPeriod =
  | { kind: "all" }
  | {
      kind: "range";
      fromDate: string;
      toDate: string;
      label: string;
      presetId?: DashboardPeriodPresetId;
    };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDay(value: string): value is string {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Quantidade de dias do intervalo, contando o primeiro e o último. */
export function countPeriodDays(fromDate: string, toDate: string): number {
  return (Date.parse(toDate) - Date.parse(fromDate)) / DAY_MS + 1;
}

export function listPeriodDays(fromDate: string, toDate: string): string[] {
  const start = Date.parse(fromDate);
  return Array.from(
    { length: Math.max(0, countPeriodDays(fromDate, toDate)) },
    (_, index) => new Date(start + index * DAY_MS).toISOString().slice(0, 10),
  );
}

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

export function toIsoDate({ year, month, day }: Ymd): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function getTodayYmd(now = new Date()): Ymd {
  return getZonedYmd(now);
}

function getZonedYmd(date: Date): Ymd {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DASHBOARD_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return { year, month, day };
}

function addDaysYmd(ymd: Ymd, delta: number): Ymd {
  const utc = new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day + delta));
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  };
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function lastMonthRange(today: Ymd): { from: string; to: string } {
  const month = today.month === 1 ? 12 : today.month - 1;
  const year = today.month === 1 ? today.year - 1 : today.year;
  const lastDay = daysInMonth(year, month);
  return {
    from: toIsoDate({ year, month, day: 1 }),
    to: toIsoDate({ year, month, day: lastDay }),
  };
}

function lastYearRange(today: Ymd): { from: string; to: string } {
  const year = today.year - 1;
  return {
    from: toIsoDate({ year, month: 1, day: 1 }),
    to: toIsoDate({ year, month: 12, day: 31 }),
  };
}

export function rangeForPreset(
  presetId: DashboardPeriodPresetId,
  now = new Date(),
): { fromDate: string; toDate: string } {
  const today = getZonedYmd(now);

  switch (presetId) {
    case "hoje":
      return {
        fromDate: toIsoDate(today),
        toDate: toIsoDate(today),
      };
    case "ontem": {
      const y = addDaysYmd(today, -1);
      return { fromDate: toIsoDate(y), toDate: toIsoDate(y) };
    }
    case "ultimos_7_dias":
      return {
        fromDate: toIsoDate(addDaysYmd(today, -6)),
        toDate: toIsoDate(today),
      };
    case "ultimos_15_dias":
      return {
        fromDate: toIsoDate(addDaysYmd(today, -14)),
        toDate: toIsoDate(today),
      };
    case "ultimos_30_dias":
      return {
        fromDate: toIsoDate(addDaysYmd(today, -29)),
        toDate: toIsoDate(today),
      };
    case "mes_passado": {
      const { from, to } = lastMonthRange(today);
      return { fromDate: from, toDate: to };
    }
    case "ano_passado": {
      const { from, to } = lastYearRange(today);
      return { fromDate: from, toDate: to };
    }
    default: {
      const _exhaustive: never = presetId;
      return _exhaustive;
    }
  }
}

function dateFromIso(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDashboardPeriodLabel(
  fromDate: string,
  toDate: string,
): string {
  const from = dateFromIso(fromDate);
  const to = dateFromIso(toDate);
  const sameDay = fromDate === toDate;

  if (sameDay) {
    return format(from, "dd MMM yyyy", { locale: ptBR });
  }

  const sameYear = fromDate.slice(0, 4) === toDate.slice(0, 4);

  if (sameYear) {
    return `${format(from, "dd MMM", { locale: ptBR })} – ${format(to, "dd MMM yyyy", { locale: ptBR })}`;
  }

  return `${format(from, "dd MMM yyyy", { locale: ptBR })} – ${format(to, "dd MMM yyyy", { locale: ptBR })}`;
}

function isPresetId(value: string): value is DashboardPeriodPresetId {
  return (DASHBOARD_PERIOD_PRESET_IDS as readonly string[]).includes(value);
}

export function parseDashboardPeriod(searchParams: {
  period?: string | string[];
  de?: string | string[];
  ate?: string | string[];
}): DashboardPeriod {
  const periodRaw = Array.isArray(searchParams.period)
    ? searchParams.period[0]
    : searchParams.period;

  if (periodRaw && isPresetId(periodRaw)) {
    const { fromDate, toDate } = rangeForPreset(periodRaw);
    return {
      kind: "range",
      fromDate,
      toDate,
      label:
        DASHBOARD_PERIOD_PRESETS.find((p) => p.id === periodRaw)?.label ??
        formatDashboardPeriodLabel(fromDate, toDate),
      presetId: periodRaw,
    };
  }

  const de = Array.isArray(searchParams.de)
    ? searchParams.de[0]
    : searchParams.de;
  const ate = Array.isArray(searchParams.ate)
    ? searchParams.ate[0]
    : searchParams.ate;

  if (
    de &&
    ate &&
    isIsoDay(de) &&
    isIsoDay(ate) &&
    de <= ate &&
    countPeriodDays(de, ate) <= MAX_PERIOD_DAYS
  ) {
    return {
      kind: "range",
      fromDate: de,
      toDate: ate,
      label: formatDashboardPeriodLabel(de, ate),
    };
  }

  return { kind: "all" };
}
