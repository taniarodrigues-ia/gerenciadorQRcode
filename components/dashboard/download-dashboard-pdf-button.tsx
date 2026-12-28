"use client";

import { useState } from "react";
import { FileDownIcon, Loader2Icon } from "lucide-react";
import {
  CHART_CAPTURE_IGNORE_ATTR,
  DASHBOARD_PDF_RECENT_ID,
  DASHBOARD_PDF_REGION_ID,
} from "@/lib/dashboard/capture";
import { useDashboardFilters } from "@/components/dashboard/dashboard-filters";
import { Button } from "@/components/ui/button";
import { APP_TIME_ZONE } from "@/lib/app-time-zone";
import { formatDayLabel } from "@/lib/dashboard/day-label";
import type { DashboardFilters } from "@/lib/dashboard/dashboard-filters";
import { withLightTheme } from "@/lib/dashboard/with-light-theme";
import { toast } from "@/lib/toast";

const STATUS_LABELS = {
  sem_expiracao: "Sem expiração",
  ativo: "Expiração futura",
  expirado: "Expirados",
} as const;

// A4 retrato, em milímetros.
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 12;

function describeFilters(
  filters: DashboardFilters,
  tagNames: Record<string, string>,
): string | null {
  const parts = [
    ...(filters.period.kind === "range"
      ? [`período ${filters.period.label}`]
      : []),
    ...filters.days.map((day) => `dia ${formatDayLabel(day)}`),
    ...filters.statuses.map((status) => STATUS_LABELS[status]),
    ...filters.tagIds.map((id) => `tag ${tagNames[id] ?? id}`),
  ];
  return parts.length > 0 ? parts.join(", ") : null;
}

function fileDate(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Gera um PDF (A4) com os cards, os gráficos e os links recentes do dashboard. */
export function DownloadDashboardPdfButton({
  tagNames,
}: {
  tagNames: Record<string, string>;
}) {
  const { filters } = useDashboardFilters();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    // Cards + gráficos e, em seguida, o card “Links recentes”.
    const regions = [DASHBOARD_PDF_REGION_ID, DASHBOARD_PDF_RECENT_ID]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (regions.length === 0 || busy) return;
    setBusy(true);

    try {
      const [{ domToJpeg }, { jsPDF }] = await Promise.all([
        import("modern-screenshot"),
        import("jspdf"),
      ]);

      // JPEG em 2x: nítido na impressão e leve para mandar por e-mail
      // (em PNG o arquivo passava de 15 MB).
      // Mesma escala em todas as áreas (a da primeira, que ocupa a largura
      // útil da página), para o texto ter o mesmo tamanho no PDF inteiro.
      const fullWidthPx = regions[0]!.getBoundingClientRect().width;
      // O PDF sai sempre no tema claro (melhor para imprimir), mesmo com a
      // tela no escuro; o tema volta ao normal logo depois.
      const images = await withLightTheme(() =>
        Promise.all(
          regions.map(async (element) => ({
            widthPx: element.getBoundingClientRect().width,
            data: await domToJpeg(element, {
              scale: 2,
              quality: 0.9,
              // Fundo branco, como papel (o fundo da tela é semitransparente
              // e ficaria cinza-escuro no JPEG).
              backgroundColor: "#ffffff",
              filter: (node) =>
                !(
                  node instanceof Element &&
                  node.hasAttribute(CHART_CAPTURE_IGNORE_ATTR)
                ),
            }),
          })),
        ),
      );

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const now = new Date();

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(15);
      pdf.text("QR Links — Dashboard", MARGIN, MARGIN + 4);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(110);
      const generatedAt = now.toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: APP_TIME_ZONE,
      });
      let cursorY = MARGIN + 10;
      pdf.text(`Gerado em ${generatedAt}`, MARGIN, cursorY);

      const filterText = describeFilters(filters, tagNames);
      const filterLines: string[] = pdf.splitTextToSize(
        `Filtros: ${filterText ?? "nenhum (todos os links)"}`,
        PAGE_WIDTH - MARGIN * 2,
      );
      cursorY += 4.5;
      pdf.text(filterLines, MARGIN, cursorY);
      cursorY += filterLines.length * 4 + 3;
      pdf.setTextColor(0);

      const usableWidth = PAGE_WIDTH - MARGIN * 2;
      const mmPerPx = usableWidth / fullWidthPx;
      const gap = 5;

      images.forEach((image, index) => {
        const props = pdf.getImageProperties(image.data);
        let width = image.widthPx * mmPerPx;
        let height = (props.height / props.width) * width;
        const pageTop = MARGIN;
        const pageBottom = PAGE_HEIGHT - MARGIN;

        if (index > 0) cursorY += gap;
        // Não cabe no resto da página: vai para uma página nova.
        if (cursorY + height > pageBottom && cursorY > pageTop + 1) {
          pdf.addPage();
          cursorY = pageTop;
        }
        // Mais alta que uma página inteira: encolhe para caber.
        const available = pageBottom - cursorY;
        if (height > available) {
          width *= available / height;
          height = available;
        }

        pdf.addImage(image.data, "JPEG", MARGIN, cursorY, width, height);
        cursorY += height;
      });

      pdf.save(`dashboard-qr-links-${fileDate(now)}.pdf`);
      toast.success("PDF do dashboard baixado.");
    } catch {
      toast.error("Não foi possível gerar o PDF do dashboard.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      onClick={handleClick}
      disabled={busy}
      aria-label="Baixar PDF dos cards, gráficos e links recentes do dashboard"
    >
      {busy ? (
        <Loader2Icon className="size-4 animate-spin" />
      ) : (
        <FileDownIcon className="size-4" />
      )}
      {busy ? "Gerando PDF…" : "Baixar PDF"}
    </Button>
  );
}
