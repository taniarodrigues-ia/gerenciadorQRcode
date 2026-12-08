"use client";

import { Button } from "@/components/ui/button";

type DownloadQrPngButtonProps = {
  canvasId: string;
  filename: string;
  className?: string;
};

export function DownloadQrPngButton({
  canvasId,
  filename,
  className,
}: DownloadQrPngButtonProps) {
  function handleDownload() {
    const canvas = document.getElementById(canvasId);
    if (!(canvas instanceof HTMLCanvasElement)) return;

    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={className}
      onClick={handleDownload}
    >
      Baixar PNG
    </Button>
  );
}
