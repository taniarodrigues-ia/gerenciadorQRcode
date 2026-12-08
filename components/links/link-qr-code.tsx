"use client";

import {
  QR_SIZE_DEFAULT,
  useResponsiveQrSize,
} from "@/hooks/use-responsive-qr-size";
import { hoverTransitionClass, qrTheme3dClass } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";
import { QRCodeSVG } from "qrcode.react";

type LinkQrCodeProps = {
  /** URL completa codificada no QR (link curto público). */
  shortUrl: string;
  size?: number;
  /** Ajusta o QR ao espaço disponível (recomendado em mobile). */
  responsive?: boolean;
  caption?: string;
  className?: string;
};

export function LinkQrCode({
  shortUrl,
  size = QR_SIZE_DEFAULT,
  responsive = true,
  caption = "Aponte a câmera para abrir o link curto.",
  className,
}: LinkQrCodeProps) {
  const value = shortUrl.trim();
  const { containerRef, size: measuredSize } = useResponsiveQrSize(size);
  const qrSize = responsive ? measuredSize : size;

  if (!value) return null;

  return (
    <figure
      className={cn(
        "mx-auto flex w-full max-w-[min(100%,18rem)] flex-col items-center gap-3 rounded-xl border bg-card p-3",
        hoverTransitionClass,
        qrTheme3dClass,
        className,
      )}
    >
      <div
        ref={responsive ? containerRef : undefined}
        className={cn(
          "flex w-full items-center justify-center",
          responsive
            ? "aspect-square min-h-[7.5rem] min-w-[7.5rem] max-w-full"
            : "shrink-0",
        )}
        style={responsive ? undefined : { width: qrSize, height: qrSize }}
      >
        <QRCodeSVG
          value={value}
          size={qrSize}
          level="M"
          marginSize={2}
          title="QR Code do link curto"
          className="h-auto max-h-full w-full max-w-full"
        />
      </div>
      {caption ? (
        <figcaption className="w-full max-w-full px-1 text-center text-xs leading-relaxed text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
