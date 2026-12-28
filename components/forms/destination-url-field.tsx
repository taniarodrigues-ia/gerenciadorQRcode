"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { FieldCallout } from "@/components/ui/field-callout";
import {
  FieldRequiredMark,
  type FieldRequiredStyle,
} from "@/components/forms/field-required-mark";
import {
  formCompoundInputClass,
  formCompoundPrefixClass,
  formCompoundShellClass,
} from "@/components/forms/form-control-styles";
import { requiredFieldMessages } from "@/lib/required-field-messages";
import { stripDestinationUrlForInput } from "@/lib/validations/link";
import { cn } from "@/lib/utils";

type DestinationUrlFieldProps = {
  error?: string;
  defaultHost?: string;
  fieldName?: string;
  inputId?: string;
  label?: string;
  required?: boolean;
  requiredStyle?: FieldRequiredStyle;
  helpStyle?: "full" | "compact";
  helpText?: ReactNode;
};

export function DestinationUrlField({
  error,
  defaultHost = "",
  fieldName = "destinationUrl",
  inputId = "destinationUrl",
  label = "URL de destino",
  required = true,
  requiredStyle = "hint",
  helpStyle = "full",
  helpText,
}: DestinationUrlFieldProps) {
  const [host, setHost] = useState(defaultHost);
  const [localHint, setLocalHint] = useState<string | null>(null);

  const calloutMessage = error ?? localHint;
  const describedBy = calloutMessage
    ? "destination-url-help destination-url-callout"
    : "destination-url-help";

  const shellClass = useMemo(
    () =>
      formCompoundShellClass({
        emphasis: calloutMessage ? "error" : "default",
      }),
    [calloutMessage],
  );

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId}>
        {label}
        {required ? <FieldRequiredMark style={requiredStyle} /> : null}
      </Label>

      <input type="hidden" name={fieldName} value={host} />

      <div className={shellClass}>
        <span className={cn(formCompoundPrefixClass, "max-w-none")} aria-hidden>
          https://
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="url"
          value={host}
          onChange={(event) => {
            setLocalHint(null);
            setHost(stripDestinationUrlForInput(event.target.value));
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData("text");
            setHost(stripDestinationUrlForInput(pasted));
          }}
          onBlur={() => {
            if (!required) {
              setLocalHint(null);
              return;
            }
            if (!host.trim()) {
              setLocalHint(requiredFieldMessages.destinationUrl);
              return;
            }
            setLocalHint(null);
          }}
          autoComplete="url"
          required={required}
          aria-invalid={Boolean(calloutMessage)}
          aria-describedby={describedBy}
          className={formCompoundInputClass}
        />
      </div>

      {calloutMessage ? (
        <FieldCallout
          id="destination-url-callout"
          message={calloutMessage}
          className="max-w-md"
        />
      ) : null}

      <p id="destination-url-help" className="text-sm text-muted-foreground">
        {helpText ? (
          helpText
        ) : helpStyle === "compact" ? (
          <>
            Digite apenas o endereço; o prefixo{" "}
            <span className="font-mono text-foreground/80">https://</span> já
            está incluído.
          </>
        ) : (
          <>
            O prefixo{" "}
            <span className="font-mono text-foreground/80">https://</span> é
            adicionado automaticamente. Digite host e caminho, por exemplo{" "}
            <span className="font-mono text-foreground/80">
              app-tech-virid.vercel.app
            </span>{" "}
            ou{" "}
            <span className="font-mono text-foreground/80">
              www.seusite.com.br/pagina
            </span>
            . Em URLs{" "}
            <span className="font-mono text-foreground/80">*.vercel.app</span>,
            não use <span className="font-mono text-foreground/80">www.</span>{" "}
            no início — o certificado HTTPS da Vercel não cobre esse formato.
          </>
        )}
      </p>
    </div>
  );
}
