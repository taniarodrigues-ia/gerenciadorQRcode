"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { duplicateLink } from "@/app/actions/duplicate-link";
import { linkCardTileActionBase } from "@/components/links/link-qr-dialog";
import type { LinkListItem } from "@/lib/links/list-links";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type DuplicateLinkDialogContextValue = {
  openDuplicateLink: (link: LinkListItem) => void;
};

const DuplicateLinkDialogContext =
  createContext<DuplicateLinkDialogContextValue | null>(null);

function useDuplicateLinkDialog() {
  const value = useContext(DuplicateLinkDialogContext);
  if (!value) {
    throw new Error(
      "useDuplicateLinkDialog deve ser usado dentro de DuplicateLinkDialogProvider",
    );
  }
  return value;
}

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <rect x="9" y="9" width="11" height="11" rx="1.5" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white";

const ghostButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

export function DuplicateLinkDialogProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [link, setLink] = useState<LinkListItem | null>(null);
  const [isPending, startTransition] = useTransition();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const open = link !== null;
  const displayTitle = link?.title?.trim() || link?.slug || "";

  const openDuplicateLink = useCallback((target: LinkListItem) => {
    setLink(target);
  }, []);

  const closeDialog = useCallback(() => {
    if (isPending) return;
    setLink(null);
  }, [isPending]);

  const confirmDuplicate = useCallback(() => {
    if (!link) return;

    startTransition(async () => {
      const result = await duplicateLink(link.id);
      if (result.status === "success") {
        toast.success(`Link duplicado: /r/${result.slug}`);
        setLink(null);
        router.refresh();
        return;
      }
      toast.error(result.message);
    });
  }, [link, router]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) closeDialog();
    };

    window.addEventListener("keydown", handleKeyDown);
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeDialog, isPending]);

  return (
    <DuplicateLinkDialogContext.Provider value={{ openDuplicateLink }}>
      {children}

      {open && link ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Fechar confirmação"
            className="absolute inset-0 bg-zinc-900/50 backdrop-blur-[1px] dark:bg-black/60"
            onClick={closeDialog}
            disabled={isPending}
          />

          <div
            ref={panelRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            tabIndex={-1}
            className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl outline-none dark:border-zinc-700 dark:bg-zinc-900"
          >
            <header className="mb-4">
              <h2
                id={titleId}
                className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Duplicar link?
              </h2>
              <p
                id={descriptionId}
                className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
              >
                Será criado um novo link com o mesmo destino, tags e expiração
                de{" "}
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  {displayTitle}
                </span>
                . O slug será novo (novo QR Code); o título ganha{" "}
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  (cópia)
                </span>
                .
              </p>
            </header>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDialog}
                disabled={isPending}
                className={ghostButtonClass}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDuplicate}
                disabled={isPending}
                className={primaryButtonClass}
              >
                {isPending ? "Duplicando…" : "Duplicar link"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </DuplicateLinkDialogContext.Provider>
  );
}

type DuplicateLinkButtonProps = {
  link: LinkListItem;
  className?: string;
  tile?: boolean;
};

export function DuplicateLinkButton({
  link,
  className,
  tile = false,
}: DuplicateLinkButtonProps) {
  const { openDuplicateLink } = useDuplicateLinkDialog();

  if (!tile) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => openDuplicateLink(link)}
      className={cn(
        linkCardTileActionBase,
        "text-zinc-800 dark:text-zinc-100",
        className,
      )}
      aria-label="Duplicar link"
      title="Duplicar link"
    >
      <CopyIcon className="h-3.5 w-3.5 shrink-0 text-zinc-700 dark:text-zinc-200" />
      Duplicar
    </button>
  );
}
