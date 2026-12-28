"use client";

import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { ptBR } from "react-day-picker/locale";
import { useDashboardFilters } from "@/components/dashboard/dashboard-filters";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { captureIgnoreProps } from "@/lib/dashboard/capture";
import {
  DASHBOARD_PERIOD_PRESETS,
  formatDashboardPeriodLabel,
  getTodayYmd,
  rangeForPreset,
  toIsoDate,
  type DashboardPeriod,
} from "@/lib/dashboard/dashboard-period";
import { cn } from "@/lib/utils";

const ALL_PERIOD_LABEL = "Todo o período";

function dateFromIso(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function isoFromDate(date: Date): string {
  return toIsoDate({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}

function PeriodOption({
  label,
  active,
  onSelect,
}: {
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={cn(
        "rounded-md px-3 py-2 text-left text-xs whitespace-nowrap transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
        active && "bg-primary/10 font-semibold",
      )}
    >
      {label}
    </button>
  );
}

function PeriodPanel({
  period,
  onApply,
}: {
  period: DashboardPeriod;
  onApply: (period: DashboardPeriod) => void;
}) {
  /** Primeiro dia já clicado, à espera do segundo. */
  const [start, setStart] = useState<Date | null>(null);
  const today = dateFromIso(toIsoDate(getTodayYmd()));

  const applied =
    period.kind === "range"
      ? { from: dateFromIso(period.fromDate), to: dateFromIso(period.toDate) }
      : undefined;

  function handleDayClick(day: Date) {
    if (!start) {
      setStart(day);
      return;
    }
    const [fromDate, toDate] = [
      isoFromDate(start),
      isoFromDate(day),
    ].toSorted();
    onApply({
      kind: "range",
      fromDate,
      toDate,
      label: formatDashboardPeriodLabel(fromDate, toDate),
    });
  }

  return (
    <div className="flex flex-col sm:flex-row">
      <div
        role="group"
        aria-label="Atalhos de período"
        className="grid grid-cols-2 content-start gap-0.5 border-b border-border p-2 sm:flex sm:w-36 sm:flex-col sm:border-r sm:border-b-0"
      >
        <PeriodOption
          label={ALL_PERIOD_LABEL}
          active={period.kind === "all"}
          onSelect={() => onApply({ kind: "all" })}
        />
        {DASHBOARD_PERIOD_PRESETS.map((preset) => (
          <PeriodOption
            key={preset.id}
            label={preset.label}
            active={period.kind === "range" && period.presetId === preset.id}
            onSelect={() =>
              onApply({
                kind: "range",
                presetId: preset.id,
                label: preset.label,
                ...rangeForPreset(preset.id),
              })
            }
          />
        ))}
      </div>
      <div className="p-2">
        <Calendar
          mode="range"
          locale={ptBR}
          selected={start ? { from: start, to: undefined } : applied}
          onSelect={(_range, day) => handleDayClick(day)}
          disabled={{ after: today }}
          defaultMonth={applied?.to ?? today}
          className="mx-auto"
        />
        <p
          className="px-2 pb-1 text-center text-xs text-muted-foreground"
          aria-live="polite"
        >
          {start ? "Agora clique no dia final" : "Clique no dia inicial"}
        </p>
      </div>
    </div>
  );
}

/** Período do dashboard (data de cadastro): atalhos e calendário num só botão. */
export function DashboardPeriodFilter() {
  const { filters, enabled, setPeriod } = useDashboardFilters();
  const [open, setOpen] = useState(false);
  const { period } = filters;

  if (!enabled) return null;

  const label = period.kind === "range" ? period.label : ALL_PERIOD_LABEL;

  return (
    <section
      aria-label="Período do dashboard"
      className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      {...captureIgnoreProps}
    >
      <div>
        <h2 className="text-sm font-semibold">Período</h2>
        <p className="text-xs text-muted-foreground">
          Filtre cards e gráficos pela data de cadastro do link.
        </p>
      </div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="lg"
              aria-label={`Período: ${label}`}
              className={cn(
                "w-full justify-between gap-3 font-normal sm:w-60",
                period.kind === "range" && "border-primary/40 bg-primary/5",
              )}
            >
              <span className="truncate">{label}</span>
              <CalendarIcon className="size-4 text-muted-foreground" />
            </Button>
          }
        />
        <PopoverContent align="end" className="w-auto gap-0 p-0">
          <PeriodPanel
            period={period}
            onApply={(next) => {
              setOpen(false);
              setPeriod(next);
            }}
          />
        </PopoverContent>
      </Popover>
    </section>
  );
}
