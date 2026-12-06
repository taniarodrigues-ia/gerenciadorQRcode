"use client";

import { QRCodeSVG } from "qrcode.react";

type LinkQrCodeProps = {
  /** URL completa codificada no QR (link curto público). */
  shortUrl: string;
  size?: number;
  caption?: string;
};

export function LinkQrCode({
  shortUrl,
  size = 168,
  caption = "Aponte a câmera para abrir o link curto.",
}: LinkQrCodeProps) {
  const value = shortUrl.trim();
  if (!value) return null;

  return (
    <figure className="flex flex-col items-center gap-3 rounded-xl border border-zinc-200/80 bg-white p-3 shadow-sm dark:border-zinc-600 dark:bg-zinc-950">
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        marginSize={2}
        title="QR Code do link curto"
        className="h-auto max-w-full"
      />
      {caption ? (
        <figcaption className="max-w-[14rem] text-center text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
