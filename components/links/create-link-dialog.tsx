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
import { useRouter } from "next/navigation";
import { CreateLinkForm } from "@/components/forms/create-link-form";
import type { TagOption } from "@/components/forms/tag-multi-select";
import { linkToFormInitial } from "@/lib/links/link-form-initial";
import type { LinkListItem } from "@/lib/links/list-links";
import { linkCardTileActionBase } from "@/components/links/link-qr-dialog";
import { cn } from "@/lib/utils";

type DialogMode = { kind: "create" } | { kind: "edit"; link: LinkListItem };

type CreateLinkDialogContextValue = {
  openCreateLink: () => void;
  openEditLink: (link: LinkListItem) => void;
};

const CreateLinkDialogContext =
  createContext<CreateLinkDialogContextValue | null>(null);

export function useCreateLinkDialog() {
  const value = useContext(CreateLinkDialogContext);
  if (!value) {
    throw new Error(
      "useCreateLinkDialog deve ser usado dentro de CreateLinkDialogProvider",
    );
  }
  return value;
}

const primaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white dark:focus-visible:ring-zinc-100/15";

const secondaryButtonClass =
  "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 text-sm font-medium text-zinc-800 shadow-sm transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100/15";

function PencilIcon({ className }: { className?: string }) {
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
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}

type CreateLinkDialogProviderProps = {
  children: ReactNode;
  tags: TagOption[];
  shortLinkPrefix: string;
  defaultOpen?: boolean;
};

export function CreateLinkDialogProvider({
  children,
  tags,
  shortLinkPrefix,
  defaultOpen = false,
}: CreateLinkDialogProviderProps) {
  const router = useRouter();
  const [dialog, setDialog] = useState<DialogMode | null>(
    defaultOpen ? { kind: "create" } : null,
  );
  const [createFormKey, setCreateFormKey] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const open = dialog !== null;
  const isEdit = dialog?.kind === "edit";

  const openCreateLink = useCallback(() => {
    setCreateFormKey((current) => current + 1);
    setDialog({ kind: "create" });
  }, []);

  const openEditLink = useCallback((link: LinkListItem) => {
    setDialog({ kind: "edit", link });
  }, []);

  const closeDialog = useCallback(() => {
    setDialog(null);
    router.replace("/links", { scroll: false });
  }, [router]);

  const handleFormSuccess = useCallback(() => {
    closeDialog();
    router.refresh();
  }, [closeDialog, router]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDialog();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeDialog]);

  const formKey =
    dialog?.kind === "edit" ? dialog.link.id : `create-${createFormKey}`;

  const initial =
    dialog?.kind === "edit" ? linkToFormInitial(dialog.link) : undefined;

  return (
    <CreateLinkDialogContext.Provider value={{ openCreateLink, openEditLink }}>
      {children}

      {open && dialog ? (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
          <button
            type="button"
            aria-label="Fechar formulário de link"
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
            className="relative z-10 my-4 w-full max-w-lg rounded-2xl border border-zinc-200 bg-white shadow-xl outline-none dark:border-zinc-700 dark:bg-zinc-900"
          >
            <header className="flex items-start justify-between gap-4 border-b border-zinc-100 px-6 py-5 dark:border-zinc-800">
              <div className="min-w-0 pr-2">
                <h2
                  id={titleId}
                  className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
                >
                  {isEdit ? "Editar link" : "Novo link para QR Code"}
                </h2>
                <p
                  id={descriptionId}
                  className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400"
                >
                  {isEdit
                    ? "Atualize título, destino, slug, tags ou expiração. O mesmo QR Code continua válido se o slug não mudar."
                    : "Cadastre o destino. Após salvar, use a página Novo link ou Editar para ver o QR Code."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                className="shrink-0 rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100/15"
                aria-label="Fechar"
              >
                <span aria-hidden className="text-lg leading-none">
                  ×
                </span>
              </button>
            </header>

            <div className="max-h-[min(70vh,720px)] overflow-y-auto px-6 py-5">
              <CreateLinkForm
                key={formKey}
                tags={tags}
                shortLinkPrefix={shortLinkPrefix}
                variant="dialog"
                mode={isEdit ? "edit" : "create"}
                initial={initial}
                onCreatedSuccess={handleFormSuccess}
              />
            </div>
          </div>
        </div>
      ) : null}
    </CreateLinkDialogContext.Provider>
  );
}

type CreateLinkButtonProps = {
  className?: string;
  children?: ReactNode;
};

export function CreateLinkButton({
  className,
  children = "Criar link",
}: CreateLinkButtonProps) {
  const { openCreateLink } = useCreateLinkDialog();

  return (
    <button
      type="button"
      onClick={openCreateLink}
      className={cn(primaryButtonClass, className)}
    >
      {children}
    </button>
  );
}

type EditLinkButtonProps = {
  link: LinkListItem;
  className?: string;
  compact?: boolean;
  tile?: boolean;
};

export function EditLinkButton({
  link,
  className,
  compact = false,
  tile = false,
}: EditLinkButtonProps) {
  const { openEditLink } = useCreateLinkDialog();

  return (
    <button
      type="button"
      onClick={() => openEditLink(link)}
      className={cn(
        tile ? linkCardTileActionBase : secondaryButtonClass,
        compact && "w-9 shrink-0 px-0",
        className,
      )}
      aria-label={compact ? "Editar link" : undefined}
      title={compact ? "Editar link" : undefined}
    >
      <PencilIcon className="h-4 w-4 shrink-0 text-zinc-700 dark:text-zinc-200" />
      {compact ? <span className="sr-only">Editar</span> : "Editar"}
    </button>
  );
}
