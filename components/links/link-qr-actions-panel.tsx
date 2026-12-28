"use client";

import { QRCodeCanvas } from "qrcode.react";
import { CopyTextButton } from "@/components/links/copy-text-button";
import { DownloadQrPngButton } from "@/components/links/download-qr-png-button";
import { useResponsiveQrSize } from "@/hooks/use-responsive-qr-size";
import {
  hoverSurfaceClass,
  hoverTransitionClass,
  qrTheme3dClass,
} from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

export function slugFromShortUrl(shortUrl: string): string {
  try {
    const segments = new URL(shortUrl).pathname.split("/").filter(Boolean);
    return segments.at(-1) ?? "link";
  } catch {
    return "link";
  }
}

type LinkQrActionsPanelProps = {
  shortUrl: string;
  slug: string;
  canvasId: string;
  className?: string;
};

export function LinkQrActionsPanel({
  shortUrl,
  slug,
  canvasId,
  className,
}: LinkQrActionsPanelProps) {
  const { containerRef, size } = useResponsiveQrSize(160);

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-muted/25 p-3 sm:p-4",
        hoverTransitionClass,
        hoverSurfaceClass,
        className,
      )}
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="w-full max-w-[min(100%,11rem)] shrink-0 self-center sm:w-auto sm:max-w-[10.5rem] sm:self-start">
          <div
            className={cn(
              "rounded-xl border bg-background p-2.5 sm:p-3",
              hoverTransitionClass,
              qrTheme3dClass,
            )}
          >
            <div
              ref={containerRef}
              className="mx-auto aspect-square w-full min-w-[7.5rem] max-w-full"
            >
              <QRCodeCanvas
                id={canvasId}
                value={shortUrl}
                size={size}
                level="M"
                marginSize={2}
                title="QR Code do link curto"
                className="h-auto max-h-full w-full max-w-full"
              />
            </div>
          </div>
        </div>

        <div className="w-full min-w-0 flex-1 space-y-3 sm:pt-1">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Link no QR Code
            </p>
            <p className="mt-1.5 break-all font-mono text-sm leading-snug text-foreground">
              {shortUrl}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <CopyTextButton
              text={shortUrl}
              label="Copiar link"
              className="w-full"
            />
            <DownloadQrPngButton
              canvasId={canvasId}
              filename={`qr-${slug}.png`}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
