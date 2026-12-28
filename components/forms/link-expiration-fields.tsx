"use client";

import { useMemo, useState } from "react";
import { DatetimePickerField } from "@/components/forms/datetime-picker-field";
import { DestinationUrlField } from "@/components/forms/destination-url-field";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/lib/toast";

type LinkExpirationFieldsProps = {
  error?: string;
  expiredUrlError?: string;
  defaultExpiresAt?: string | null;
  defaultExpiredHost?: string;
};

export function LinkExpirationFields({
  error,
  expiredUrlError,
  defaultExpiresAt = null,
  defaultExpiredHost = "",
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
    <section className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <Label className="text-sm font-semibold">Esse link expira?</Label>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Defina quando o link deve deixar de funcionar e, se quiser, para
            qual URL redirecionar depois disso.
          </p>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={(checked) => {
            setEnabled(checked);
            if (checked) {
              toast.info("Expiração ativada. Defina data e hora.");
            } else {
              setExpiresAt(null);
              toast.info("Expiração desativada.");
            }
          }}
          aria-label="Ativar expiração do link"
        />
      </header>

      <input
        type="hidden"
        name="linkExpires"
        value={enabled ? "true" : "false"}
      />

      {enabled ? (
        <>
          <DatetimePickerField
            name="expiresAt"
            value={expiresAt}
            onChange={setExpiresAt}
            minDateTime={minDateTime}
            error={error}
            required
          />
          <DestinationUrlField
            fieldName="expiredDestinationUrl"
            inputId="expiredDestinationUrl"
            label="Link de página expirada"
            defaultHost={defaultExpiredHost}
            required={false}
            helpStyle="compact"
            helpText={
              <>
                Opcional. Se ficar em branco, quem escanear o QR após a data
                verá a página{" "}
                <span className="font-mono text-foreground/80">
                  /link-expirado
                </span>{" "}
                do gerenciador.
              </>
            }
            error={expiredUrlError}
          />
        </>
      ) : null}
    </section>
  );
}
