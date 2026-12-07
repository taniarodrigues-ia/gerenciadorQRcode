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
import { deleteLink } from "@/app/actions/delete-link";
import {
  linkActionButtonClass,
  linkCardTileActionBase,
} from "@/components/links/link-qr-dialog";
import type { LinkListItem } from "@/lib/links/list-links";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type DeleteLinkDialogContextValue = {
  openDeleteLink: (link: LinkListItem) => void;
};

const DeleteLinkDialogContext =
  createContext<DeleteLinkDialogContextValue | null>(null);

function useDeleteLinkDialog() {
  const value = useContext(DeleteLinkDialogContext);
  if (!value) {
    throw new Error(
      "useDeleteLinkDialog deve ser usado dentro de DeleteLinkDialogProvider",
    );
  }
  return value;
}

function TrashIcon({ className }: { className?: string }) {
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
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 12v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V7" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

const dangerButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg bg-red-600 px-5 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/30 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-red-600 dark:hover:bg-red-500";

const ghostButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

export function DeleteLinkDialogProvider({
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

  const openDeleteLink = useCallback((target: LinkListItem) => {
    setLink(target);
  }, []);

  const closeDialog = useCallback(() => {
    if (isPending) return;
    setLink(null);
  }, [isPending]);

  const confirmDelete = useCallback(() => {
    if (!link) return;

    startTransition(async () => {
      const result = await deleteLink(link.id);
      if (result.status === "success") {
        toast.success("Link excluído.");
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
    <DeleteLinkDialogContext.Provider value={{ openDeleteLink }}>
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
                Excluir link?
              </h2>
              <p
                id={descriptionId}
                className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
              >
                Esta ação não pode ser desfeita. O link curto{" "}
                <span className="font-mono text-zinc-800 dark:text-zinc-200">
                  /r/{link.slug}
                </span>{" "}
                deixará de funcionar.
                {displayTitle ? (
                  <>
                    {" "}
                    Link:{" "}
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {displayTitle}
                    </span>
                    .
                  </>
                ) : null}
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
                onClick={confirmDelete}
                disabled={isPending}
                className={dangerButtonClass}
              >
                {isPending ? "Excluindo…" : "Excluir link"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </DeleteLinkDialogContext.Provider>
  );
}

type DeleteLinkButtonProps = {
  link: LinkListItem;
  className?: string;
  compact?: boolean;
  tile?: boolean;
};

export function DeleteLinkButton({
  link,
  className,
  compact = false,
  tile = false,
}: DeleteLinkButtonProps) {
  const { openDeleteLink } = useDeleteLinkDialog();

  return (
    <button
      type="button"
      onClick={() => openDeleteLink(link)}
      className={cn(
        tile ? linkCardTileActionBase : linkActionButtonClass,
        compact && "w-9 shrink-0 px-0",
        tile
          ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
          : "text-red-700 hover:bg-red-50 hover:text-red-800 dark:text-red-300 dark:hover:bg-red-950/40 dark:hover:text-red-200",
        className,
      )}
      aria-label="Excluir link"
      title="Excluir link"
    >
      <TrashIcon className="h-4 w-4 shrink-0" />
      {compact ? <span className="sr-only">Excluir</span> : "Excluir"}
    </button>
  );
}
