"use client";

import { useMemo, useState } from "react";
import { DatetimePickerField } from "@/components/forms/datetime-picker-field";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type LinkExpirationFieldsProps = {
  error?: string;
  defaultExpiresAt?: string | null;
};

export function LinkExpirationFields({
  error,
  defaultExpiresAt = null,
}: LinkExpirationFieldsProps) {
  const [enabled, setEnabled] = useState(Boolean(defaultExpiresAt));
  const [expiresAt, setExpiresAt] = useState<Date | null>(() =>
    defaultExpiresAt ? new Date(defaultExpiresAt) : null,
  );

  const minDateTime = useMemo(() => {
    const next = new Date();
    next.setMinutes(next.getMinutes() + 1);
    next.setSeconds(0, 0);
    return next;
  }, []);

  return (
    <section className="space-y-4">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Esse link expira?
          </p>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Defina quando o link deve deixar de funcionar.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => {
            setEnabled((current) => {
              const next = !current;
              if (next) {
                toast.info("Expiração ativada. Defina data e hora.");
              } else {
                setExpiresAt(null);
                toast.info("Expiração desativada.");
              }
              return next;
            });
          }}
          className={cn(
            "relative mt-0.5 inline-flex h-7 w-12 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:focus-visible:ring-zinc-100/15",
            enabled
              ? "border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100"
              : "border-zinc-300 bg-zinc-200 dark:border-zinc-600 dark:bg-zinc-700",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
              enabled && "translate-x-5",
            )}
          />
        </button>
      </header>

      <input
        type="hidden"
        name="linkExpires"
        value={enabled ? "true" : "false"}
      />

      {enabled ? (
        <DatetimePickerField
          name="expiresAt"
          value={expiresAt}
          onChange={setExpiresAt}
          minDateTime={minDateTime}
          error={error}
          required
        />
      ) : null}
    </section>
  );
}
