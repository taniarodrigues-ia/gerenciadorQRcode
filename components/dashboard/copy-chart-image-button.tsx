"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { CheckIcon, CopyIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "@/lib/toast";

/** Marque elementos com este atributo para que fiquem fora da imagem. */
export const CHART_CAPTURE_IGNORE_ATTR = "data-chart-capture-ignore";

const COPIED_FEEDBACK_MS = 2_000;

type CopyState = "idle" | "copying" | "copied";

/** Gera o PNG do elemento (2x para ficar nítido em e-mails e telas retina). */
async function renderElementToPng(element: HTMLElement): Promise<Blob> {
  const { domToBlob } = await import("modern-screenshot");
  const background = getComputedStyle(element).backgroundColor;

  return domToBlob(element, {
    type: "image/png",
    scale: 2,
    backgroundColor:
      background && background !== "rgba(0, 0, 0, 0)" ? background : "#ffffff",
    filter: (node) =>
      !(
        node instanceof Element && node.hasAttribute(CHART_CAPTURE_IGNORE_ATTR)
      ),
  });
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function canCopyImages() {
  return (
    typeof ClipboardItem !== "undefined" &&
    typeof navigator.clipboard?.write === "function"
  );
}

type CopyChartImageButtonProps = {
  /** Elemento que vira imagem (normalmente o card inteiro do gráfico). */
  targetRef: RefObject<HTMLElement | null>;
  /** Nome do gráfico, usado no aviso e no arquivo baixado como alternativa. */
  chartName: string;
};

/**
 * Tira uma “foto” do gráfico e copia para a área de transferência,
 * pronta para colar no e-mail. Se o navegador não permitir copiar imagens,
 * baixa o PNG.
 */
export function CopyChartImageButton({
  targetRef,
  chartName,
}: CopyChartImageButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const resetTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const fileName = `grafico-${chartName
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.png`;

  async function handleClick() {
    const element = targetRef.current;
    if (!element || state === "copying") return;

    setState("copying");
    // O PNG é passado como promessa ao ClipboardItem ainda dentro do clique:
    // o Safari só permite escrever na área de transferência assim.
    const pngPromise = renderElementToPng(element);

    try {
      if (!canCopyImages()) throw new Error("clipboard-unsupported");
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": pngPromise }),
      ]);
      setState("copied");
      toast.success(
        `Gráfico “${chartName}” copiado. Cole no e-mail ou em outro lugar.`,
      );
      resetTimer.current = window.setTimeout(
        () => setState("idle"),
        COPIED_FEEDBACK_MS,
      );
    } catch {
      try {
        downloadBlob(await pngPromise, fileName);
        toast.info(
          "Seu navegador não deixou copiar a imagem. Baixamos o PNG do gráfico.",
        );
      } catch {
        toast.error("Não foi possível gerar a imagem do gráfico.");
      }
      setState("idle");
    }
  }

  const label =
    state === "copied" ? "Gráfico copiado" : "Copiar gráfico como imagem";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleClick}
            disabled={state === "copying"}
            aria-label={label}
            {...{ [CHART_CAPTURE_IGNORE_ATTR]: "" }}
            className="text-muted-foreground hover:text-foreground"
          />
        }
      >
        {state === "copying" ? (
          <Loader2Icon className="animate-spin" />
        ) : state === "copied" ? (
          <CheckIcon className="text-primary" />
        ) : (
          <CopyIcon />
        )}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
