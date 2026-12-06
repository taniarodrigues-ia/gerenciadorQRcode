"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import {
  HOUR_OPTIONS,
  MINUTE_OPTIONS,
  WEEKDAYS_PT,
  formatDatetimeDisplay,
  formatMonthYearPt,
  getCalendarCells,
  isSameDay,
  startOfDay,
} from "@/lib/datetime-picker";
import { FieldCallout } from "@/components/ui/field-callout";
import { RequiredLabelHint } from "@/components/forms/required-label-hint";
import { requiredFieldMessages } from "@/lib/required-field-messages";
import { toast } from "@/lib/toast";
import { cn, toDatetimeLocalValue } from "@/lib/utils";

type DatetimePickerFieldProps = {
  id?: string;
  name: string;
  label?: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  minDateTime: Date;
  error?: string;
  required?: boolean;
};

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
      className={className}
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

export function DatetimePickerField({
  id,
  name,
  label = "Data e hora",
  value,
  onChange,
  minDateTime,
  error,
  required,
}: DatetimePickerFieldProps) {
  const fallbackId = useId();
  const fieldId = id ?? fallbackId;
  const rootRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [requiredHint, setRequiredHint] = useState<string | null>(null);

  const initialDraft = value ?? minDateTime;
  const [viewYear, setViewYear] = useState(initialDraft.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDraft.getMonth());
  const [draftDay, setDraftDay] = useState(initialDraft);
  const [draftHour, setDraftHour] = useState(initialDraft.getHours());
  const [draftMinute, setDraftMinute] = useState(initialDraft.getMinutes());

  const calendarCells = useMemo(
    () => getCalendarCells(viewYear, viewMonth),
    [viewMonth, viewYear],
  );

  const displayError = error ?? localError ?? requiredHint ?? undefined;

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        if (required && !value) {
          setRequiredHint(requiredFieldMessages.expiresAt);
        }
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, required, value]);

  function openPicker() {
    const base = value ?? minDateTime;
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    setDraftDay(base);
    setDraftHour(base.getHours());
    setDraftMinute(base.getMinutes());
    setLocalError(null);
    setOpen(true);
  }

  function goMonth(offset: number) {
    const next = new Date(viewYear, viewMonth + offset, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function isDayDisabled(date: Date): boolean {
    return startOfDay(date).getTime() < startOfDay(minDateTime).getTime();
  }

  function applySelection() {
    const candidate = new Date(
      draftDay.getFullYear(),
      draftDay.getMonth(),
      draftDay.getDate(),
      draftHour,
      draftMinute,
      0,
      0,
    );

    if (candidate.getTime() <= Date.now()) {
      const message = "Escolha um horário futuro (não pode ser agora).";
      setLocalError(message);
      toast.error(message);
      return;
    }

    onChange(candidate);
    setLocalError(null);
    setRequiredHint(null);
    setOpen(false);
    toast.success(
      `Expiração definida para ${formatDatetimeDisplay(candidate)}.`,
    );
  }

  function clearSelection() {
    onChange(null);
    setLocalError(null);
    setRequiredHint(null);
    setOpen(false);
    toast.info("Data de expiração removida.");
  }

  return (
    <section className="space-y-2" ref={rootRef}>
      <Label htmlFor={fieldId}>
        {label}
        {required ? <RequiredLabelHint /> : null}
      </Label>

      <section className="relative">
        <button
          id={fieldId}
          type="button"
          onClick={openPicker}
          onBlur={(event) => {
            if (rootRef.current?.contains(event.relatedTarget as Node)) {
              return;
            }
            if (required && !value) {
              setRequiredHint(requiredFieldMessages.expiresAt);
            }
          }}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-invalid={Boolean(displayError)}
          aria-describedby={displayError ? `${fieldId}-error` : undefined}
          className={cn(
            "flex h-11 w-full items-center justify-between rounded-lg border border-zinc-300 bg-white px-3 text-left text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-950 dark:focus-visible:ring-zinc-100/15",
            displayError && "border-red-400",
            !value && "text-zinc-400 dark:text-zinc-500",
            value && "text-zinc-900 dark:text-zinc-100",
          )}
        >
          <span className="truncate">
            {value ? formatDatetimeDisplay(value) : "Selecione data e hora"}
          </span>
          <CalendarIcon className="h-5 w-5 shrink-0 text-zinc-500" />
        </button>

        {open ? (
          <section
            role="dialog"
            aria-label="Selecionar data e hora"
            className="absolute top-full right-0 left-0 z-50 mt-2 w-full rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            <header className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => goMonth(-1)}
                className="rounded-lg px-2 py-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Mês anterior"
              >
                ‹
              </button>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {formatMonthYearPt(viewYear, viewMonth)}
              </p>
              <button
                type="button"
                onClick={() => goMonth(1)}
                className="rounded-lg px-2 py-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Próximo mês"
              >
                ›
              </button>
            </header>

            <ul className="mb-2 grid list-none grid-cols-7 gap-1 p-0 text-center text-xs font-medium text-zinc-400">
              {WEEKDAYS_PT.map((weekday, index) => (
                <li key={`${weekday}-${index}`}>{weekday}</li>
              ))}
            </ul>

            <ul className="mb-4 grid list-none grid-cols-7 gap-1 p-0">
              {calendarCells.map((cell) => {
                const disabled = isDayDisabled(cell.date);
                const selected = isSameDay(cell.date, draftDay);
                return (
                  <li key={cell.date.toISOString()}>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => setDraftDay(cell.date)}
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-lg text-sm transition-colors",
                        !cell.inMonth && "text-zinc-300 dark:text-zinc-600",
                        cell.inMonth &&
                          !selected &&
                          !disabled &&
                          "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
                        disabled &&
                          "cursor-not-allowed text-zinc-300 dark:text-zinc-600",
                        selected &&
                          "bg-zinc-900 text-white hover:bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-100",
                      )}
                    >
                      {cell.date.getDate()}
                    </button>
                  </li>
                );
              })}
            </ul>

            <section className="mb-4 grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Hora
                </span>
                <select
                  value={draftHour}
                  onChange={(event) => setDraftHour(Number(event.target.value))}
                  className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 [color-scheme:light] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100 dark:[color-scheme:dark] dark:focus-visible:ring-zinc-100/15"
                >
                  {HOUR_OPTIONS.map((hour) => (
                    <option key={hour} value={hour}>
                      {String(hour).padStart(2, "0")}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Minuto
                </span>
                <select
                  value={draftMinute}
                  onChange={(event) =>
                    setDraftMinute(Number(event.target.value))
                  }
                  className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 [color-scheme:light] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100 dark:[color-scheme:dark] dark:focus-visible:ring-zinc-100/15"
                >
                  {MINUTE_OPTIONS.map((minute) => (
                    <option key={minute} value={minute}>
                      {String(minute).padStart(2, "0")}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            {localError ? (
              <p className="mb-3 text-sm text-red-600">{localError}</p>
            ) : null}

            <footer className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <button
                type="button"
                onClick={clearSelection}
                className="h-10 rounded-lg border border-zinc-300 bg-white text-sm font-medium text-zinc-900 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={applySelection}
                className="h-10 rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                Aplicar
              </button>
            </footer>
          </section>
        ) : null}
      </section>

      {value ? (
        <input
          type="hidden"
          name={name}
          value={toDatetimeLocalValue(value)}
          required={required}
        />
      ) : null}

      {displayError ? (
        <FieldCallout
          id={`${fieldId}-error`}
          message={displayError}
          className="max-w-md"
        />
      ) : null}
    </section>
  );
}
