"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  LinkQrActionsPanel,
  slugFromShortUrl,
} from "@/components/links/link-qr-actions-panel";
import {
  linkCardTileClassName,
  linkTableActionClassName,
} from "@/components/links/link-action-ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const QR_DIALOG_CANVAS_ID = "link-qr-dialog-canvas";

type LinkQrTarget = {
  title: string;
  shortUrl: string;
};

type LinkQrDialogContextValue = {
  openLinkQr: (target: LinkQrTarget) => void;
};

const LinkQrDialogContext = createContext<LinkQrDialogContextValue | null>(
  null,
);

export function useLinkQrDialog() {
  const value = useContext(LinkQrDialogContext);
  if (!value) {
    throw new Error(
      "useLinkQrDialog deve ser usado dentro de LinkQrDialogProvider",
    );
  }
  return value;
}

/** @deprecated Use linkTableActionClassName — mantido para imports antigos. */
export const linkActionButtonClass = linkTableActionClassName();

/** @deprecated Use linkCardTileClassName. */
export const linkCardTileActionBase = linkCardTileClassName();

function QrIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 3h2m2 0h2m-2 2v2m0-2v-2"
      />
    </svg>
  );
}

export function LinkQrDialogProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<LinkQrTarget | null>(null);
  const open = target !== null;

  const openLinkQr = useCallback((next: LinkQrTarget) => {
    setTarget(next);
  }, []);

  const closeDialog = useCallback(() => {
    setTarget(null);
  }, []);

  return (
    <LinkQrDialogContext.Provider value={{ openLinkQr }}>
      {children}

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) closeDialog();
        }}
      >
        <DialogContent className="max-w-[min(100vw-1.5rem,28rem)] gap-3 p-4 sm:max-w-lg sm:gap-4">
          {target ? (
            <>
              <DialogHeader className="pr-8 text-left">
                <DialogTitle>QR Code</DialogTitle>
                <DialogDescription className="text-pretty leading-relaxed">
                  Escaneie para abrir o link curto de “{target.title}”.
                </DialogDescription>
              </DialogHeader>

              <LinkQrActionsPanel
                shortUrl={target.shortUrl}
                slug={slugFromShortUrl(target.shortUrl)}
                canvasId={QR_DIALOG_CANVAS_ID}
              />

              <DialogFooter className="border-0 bg-transparent p-0 sm:justify-stretch">
                <Button
                  type="button"
                  className="w-full"
                  size="lg"
                  onClick={closeDialog}
                >
                  Fechar
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </LinkQrDialogContext.Provider>
  );
}

type LinkQrCodeButtonProps = {
  displayTitle: string;
  shortUrl: string;
  className?: string;
  compact?: boolean;
  tile?: boolean;
  shortLabel?: boolean;
};

export function LinkQrCodeButton({
  displayTitle,
  shortUrl,
  className,
  compact = false,
  tile = false,
  shortLabel = false,
}: LinkQrCodeButtonProps) {
  const { openLinkQr } = useLinkQrDialog();

  return (
    <Button
      type="button"
      variant="outline"
      size={tile ? "sm" : "sm"}
      onClick={() => openLinkQr({ title: displayTitle, shortUrl })}
      className={cn(
        tile ? linkCardTileClassName() : linkTableActionClassName(),
        compact && "w-9 shrink-0 px-0",
        className,
      )}
      aria-label="Ver QR Code"
      title="Ver QR Code"
    >
      <QrIcon />
      {compact ? (
        <span className="sr-only">Ver QR Code</span>
      ) : (
        <span>{shortLabel ? "QR" : "Ver QR"}</span>
      )}
    </Button>
  );
}
