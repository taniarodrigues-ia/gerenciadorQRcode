"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { LinkQrCode } from "@/components/links/link-qr-code";
import { cn } from "@/lib/utils";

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

function useLinkQrDialog() {
  const value = useContext(LinkQrDialogContext);
  if (!value) {
    throw new Error(
      "useLinkQrDialog deve ser usado dentro de LinkQrDialogProvider",
    );
  }
  return value;
}

export const linkActionButtonClass =
  "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 text-sm font-medium text-zinc-800 shadow-sm transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100/15";

/** Base dos botões de ação no rodapé do card (sem borda/sombra da tabela). */
export const linkCardTileActionBase =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:bg-zinc-900 dark:focus-visible:ring-zinc-100/15";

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
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const open = target !== null;

  const openLinkQr = useCallback((next: LinkQrTarget) => {
    setTarget(next);
  }, []);

  const closeDialog = useCallback(() => {
    setTarget(null);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDialog();
    };

    window.addEventListener("keydown", handleKeyDown);
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeDialog]);

  return (
    <LinkQrDialogContext.Provider value={{ openLinkQr }}>
      {children}

      {open && target ? (
        <div className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label="Fechar QR Code"
            className="fixed inset-0 bg-zinc-900/45 backdrop-blur-[1px] dark:bg-black/60"
            onClick={closeDialog}
          />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            tabIndex={-1}
            className="relative z-10 w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl outline-none dark:border-zinc-700 dark:bg-zinc-900"
          >
            <header className="mb-5 pr-8">
              <h2
                id={titleId}
                className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                QR Code
              </h2>
              <p
                id={descriptionId}
                className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
              >
                {target.title}
              </p>
            </header>

            <div className="flex flex-col items-center gap-4 rounded-xl bg-zinc-50/80 p-4 dark:bg-zinc-800/40">
              <LinkQrCode
                shortUrl={target.shortUrl}
                size={200}
                caption="Escaneie para abrir o link curto (redireciona para o destino)."
              />
              <code className="block w-full overflow-x-auto rounded-lg bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300">
                {target.shortUrl}
              </code>
            </div>

            <button
              type="button"
              onClick={closeDialog}
              className="absolute right-4 top-4 rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100/15"
              aria-label="Fechar"
            >
              <span aria-hidden className="text-lg leading-none">
                ×
              </span>
            </button>

            <div className="mt-6">
              <button
                type="button"
                onClick={closeDialog}
                className="h-10 w-full rounded-lg bg-zinc-900 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </LinkQrDialogContext.Provider>
  );
}

type LinkQrCodeButtonProps = {
  displayTitle: string;
  shortUrl: string;
  className?: string;
  compact?: boolean;
  /** Rodapé do card: evita estilos da tabela e usa borda lateral elevada. */
  tile?: boolean;
  /** Rótulo curto no card (ex.: "QR"). */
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
    <button
      type="button"
      onClick={() => openLinkQr({ title: displayTitle, shortUrl })}
      className={cn(
        tile ? linkCardTileActionBase : linkActionButtonClass,
        compact && "w-9 shrink-0 px-0",
        className,
      )}
      aria-label="Ver QR Code"
      title="Ver QR Code"
    >
      <QrIcon className="h-4 w-4 shrink-0 text-zinc-700 dark:text-zinc-200" />
      {compact ? (
        <span className="sr-only">Ver QR Code</span>
      ) : (
        <span>{shortLabel ? "QR" : "Ver QR"}</span>
      )}
    </button>
  );
}
