"use client";

import { useState } from "react";
import { FileDownIcon, Loader2Icon } from "lucide-react";
import { CHART_CAPTURE_IGNORE_ATTR } from "@/components/dashboard/copy-chart-image-button";
import { useDashboardFilters } from "@/components/dashboard/dashboard-filters";
import { Button } from "@/components/ui/button";
import { formatDayLabel } from "@/lib/dashboard/day-label";
import type { DashboardFilters } from "@/lib/dashboard/dashboard-filters";
import { toast } from "@/lib/toast";

/** id da área exportada (cards + gráficos). */
export const DASHBOARD_PDF_REGION_ID = "dashboard-pdf-region";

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

/** Gera um PDF (A4) só com os cards e os gráficos do dashboard. */
export function DownloadDashboardPdfButton({
  tagNames,
}: {
  tagNames: Record<string, string>;
}) {
  const { filters } = useDashboardFilters();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    const region = document.getElementById(DASHBOARD_PDF_REGION_ID);
    if (!region || busy) return;
    setBusy(true);

    try {
      const [{ domToJpeg }, { jsPDF }] = await Promise.all([
        import("modern-screenshot"),
        import("jspdf"),
      ]);

      // JPEG em 2x: nítido na impressão e leve para mandar por e-mail
      // (em PNG o arquivo passava de 15 MB).
      const image = await domToJpeg(region, {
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
      });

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

      // Imagem ocupa a largura útil; se ficar alta demais, encolhe para caber.
      const { width, height } = pdf.getImageProperties(image);
      const maxWidth = PAGE_WIDTH - MARGIN * 2;
      const maxHeight = PAGE_HEIGHT - cursorY - MARGIN;
      const scale = Math.min(maxWidth / width, maxHeight / height);
      const imageWidth = width * scale;
      const imageHeight = height * scale;
      const imageX = MARGIN + (maxWidth - imageWidth) / 2;

      pdf.addImage(image, "JPEG", imageX, cursorY, imageWidth, imageHeight);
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
      aria-label="Baixar PDF dos cards e gráficos do dashboard"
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
