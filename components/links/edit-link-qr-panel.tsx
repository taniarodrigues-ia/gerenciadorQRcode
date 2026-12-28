"use client";

import { LinkQrActionsPanel } from "@/components/links/link-qr-actions-panel";
import { cn } from "@/lib/utils";

type EditLinkQrPanelProps = {
  shortUrl: string;
  slug: string;
  className?: string;
};

const QR_CANVAS_ID = "edit-link-qr-canvas";

export function EditLinkQrPanel({
  shortUrl,
  slug,
  className,
}: EditLinkQrPanelProps) {
  return (
    <LinkQrActionsPanel
      shortUrl={shortUrl}
      slug={slug}
      canvasId={QR_CANVAS_ID}
      className={cn(className)}
    />
  );
}
