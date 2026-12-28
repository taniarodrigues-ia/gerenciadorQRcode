"use client";

import { useId, useState } from "react";
import { ptBR } from "react-day-picker/locale";
import { CalendarIcon } from "lucide-react";
import { FieldCallout } from "@/components/ui/field-callout";
import { RequiredLabelHint } from "@/components/forms/required-label-hint";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  HOUR_OPTIONS,
  MINUTE_OPTIONS,
  formatDatetimeDisplay,
  startOfDay,
} from "@/lib/datetime-picker";
import { requiredFieldMessages } from "@/lib/required-field-messages";
import { toast } from "@/lib/toast";
import { fromAppWallClock, toAppWallClock } from "@/lib/app-time-zone";
import { cn } from "@/lib/utils";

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
  const [open, setOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [requiredHint, setRequiredHint] = useState<string | null>(null);

  // Calendário e seletores trabalham no relógio de Brasília.
  const base = toAppWallClock(value ?? minDateTime);
  const [draftDay, setDraftDay] = useState<Date>(base);
  const [draftHour, setDraftHour] = useState(base.getHours());
  const [draftMinute, setDraftMinute] = useState(base.getMinutes());

  const displayError = error ?? localError ?? requiredHint ?? undefined;

  function syncDraftFromValue() {
    const next = toAppWallClock(value ?? minDateTime);
    setDraftDay(next);
    setDraftHour(next.getHours());
    setDraftMinute(next.getMinutes());
    setLocalError(null);
  }

  function applySelection() {
    const candidate = fromAppWallClock(draftDay, draftHour, draftMinute);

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
    <section className="space-y-2">
      <Label htmlFor={fieldId}>
        {label}
        {required ? <RequiredLabelHint /> : null}
      </Label>

      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (nextOpen) {
            syncDraftFromValue();
          } else if (required && !value) {
            setRequiredHint(requiredFieldMessages.expiresAt);
          }
        }}
      >
        <PopoverTrigger
          render={
            <Button
              id={fieldId}
              type="button"
              variant="outline"
              className={cn(
                "h-11 w-full justify-between px-3 font-normal",
                !value && "text-muted-foreground",
                displayError && "border-destructive",
              )}
              aria-invalid={Boolean(displayError)}
              aria-describedby={displayError ? `${fieldId}-error` : undefined}
            >
              <span className="truncate">
                {value ? formatDatetimeDisplay(value) : "Selecione data e hora"}
              </span>
              <CalendarIcon className="h-4 w-4 shrink-0 opacity-70" />
            </Button>
          }
        />

        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3">
            <Calendar
              mode="single"
              locale={ptBR}
              selected={draftDay}
              onSelect={(day) => {
                if (day) setDraftDay(day);
              }}
              defaultMonth={draftDay}
              disabled={{ before: startOfDay(toAppWallClock(minDateTime)) }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border p-3">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Hora
              </span>
              <select
                value={draftHour}
                onChange={(event) => setDraftHour(Number(event.target.value))}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                {HOUR_OPTIONS.map((hour) => (
                  <option key={hour} value={hour}>
                    {String(hour).padStart(2, "0")}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Minuto
              </span>
              <select
                value={draftMinute}
                onChange={(event) => setDraftMinute(Number(event.target.value))}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                {MINUTE_OPTIONS.map((minute) => (
                  <option key={minute} value={minute}>
                    {String(minute).padStart(2, "0")}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {localError ? (
            <p className="px-3 pb-2 text-sm text-destructive">{localError}</p>
          ) : null}

          <div className="grid grid-cols-2 gap-2 border-t border-border p-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearSelection}
            >
              Limpar
            </Button>
            <Button type="button" size="sm" onClick={applySelection}>
              Aplicar
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {value ? (
        <input
          type="hidden"
          name={name}
          value={value.toISOString()}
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
