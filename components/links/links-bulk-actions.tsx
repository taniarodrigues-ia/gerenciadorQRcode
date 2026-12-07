"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { bulkDeleteLinks } from "@/app/actions/bulk-delete-links";
import { bulkUpdateLinksTags } from "@/app/actions/bulk-update-links-tags";
import {
  TagMultiSelect,
  type TagOption,
} from "@/components/forms/tag-multi-select";
import { useLinksSelection } from "@/components/links/links-selection-context";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const barButtonClass =
  "inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-zinc-100/15";

const ghostBarButtonClass = cn(
  barButtonClass,
  "border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800",
);

const dangerBarButtonClass = cn(
  barButtonClass,
  "bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500",
);

const primaryBarButtonClass = cn(
  barButtonClass,
  "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white",
);

const modalGhostButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

const modalDangerButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg bg-red-600 px-5 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/30 disabled:cursor-not-allowed disabled:opacity-60";

const modalPrimaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white";

function ModalShell({
  open,
  title,
  description,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus();

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
      role="presentation"
    >
      <button
        type="button"
        className="absolute inset-0 bg-zinc-900/40 dark:bg-black/60"
        aria-label="Fechar"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="relative z-10 w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
      >
        <h2
          id={titleId}
          className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
        >
          {title}
        </h2>
        <p
          id={descriptionId}
          className="mt-2 text-sm text-zinc-600 dark:text-zinc-400"
        >
          {description}
        </p>
        <div className="mt-4">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>
      </div>
    </div>
  );
}

export function LinksBulkActionsBar({ tags }: { tags: TagOption[] }) {
  const router = useRouter();
  const { selectedCount, selectedIds, clear } = useLinksSelection();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const linkIds = useMemo(() => [...selectedIds], [selectedIds]);

  const closeDelete = useCallback(() => {
    if (isPending) return;
    setDeleteOpen(false);
  }, [isPending]);

  const closeTags = useCallback(() => {
    if (isPending) return;
    setTagsOpen(false);
    setTagIds([]);
  }, [isPending]);

  const confirmDelete = useCallback(() => {
    startTransition(async () => {
      const result = await bulkDeleteLinks(linkIds);
      if (result.status === "success") {
        const partial = result.deletedCount < linkIds.length;
        toast.success(
          partial
            ? `${result.deletedCount} de ${linkIds.length} links excluídos.`
            : `${result.deletedCount} links excluídos.`,
        );
        setDeleteOpen(false);
        clear();
        router.refresh();
        return;
      }
      toast.error(result.message);
    });
  }, [linkIds, clear, router]);

  const confirmTags = useCallback(() => {
    startTransition(async () => {
      const result = await bulkUpdateLinksTags({ linkIds, tagIds });
      if (result.status === "success") {
        toast.success(
          `Tags atualizadas em ${result.updatedCount} link${result.updatedCount === 1 ? "" : "s"}.`,
        );
        setTagsOpen(false);
        setTagIds([]);
        clear();
        router.refresh();
        return;
      }
      toast.error(result.message);
    });
  }, [linkIds, tagIds, clear, router]);

  if (selectedCount === 0) {
    return null;
  }

  return (
    <>
      <div
        role="region"
        aria-label="Ações em massa"
        className="links-elevated-surface links-elevated-accent links-elevated-card mb-4 flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
          {selectedCount}{" "}
          {selectedCount === 1 ? "link selecionado" : "links selecionados"}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={ghostBarButtonClass}
            onClick={clear}
            disabled={isPending}
          >
            Limpar seleção
          </button>
          <button
            type="button"
            className={primaryBarButtonClass}
            onClick={() => setTagsOpen(true)}
            disabled={isPending}
          >
            Alterar tags
          </button>
          <button
            type="button"
            className={dangerBarButtonClass}
            onClick={() => setDeleteOpen(true)}
            disabled={isPending}
          >
            Excluir
          </button>
        </div>
      </div>

      <ModalShell
        open={deleteOpen}
        title="Excluir links selecionados?"
        description={`Esta ação remove ${selectedCount} link${selectedCount === 1 ? "" : "s"} permanentemente. Os QR Codes deixam de redirecionar.`}
        onClose={closeDelete}
        footer={
          <>
            <button
              type="button"
              className={modalGhostButtonClass}
              onClick={closeDelete}
              disabled={isPending}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={modalDangerButtonClass}
              onClick={confirmDelete}
              disabled={isPending}
            >
              {isPending ? "Excluindo…" : "Excluir"}
            </button>
          </>
        }
      >
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Confirme apenas se tiver certeza. Não há como desfazer.
        </p>
      </ModalShell>

      <ModalShell
        open={tagsOpen}
        title="Alterar tags em massa"
        description={`As tags escolhidas substituem as tags atuais em ${selectedCount} link${selectedCount === 1 ? "" : "s"}. Deixe vazio para remover todas as tags.`}
        onClose={closeTags}
        footer={
          <>
            <button
              type="button"
              className={modalGhostButtonClass}
              onClick={closeTags}
              disabled={isPending}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={modalPrimaryButtonClass}
              onClick={confirmTags}
              disabled={isPending}
            >
              {isPending ? "Salvando…" : "Aplicar tags"}
            </button>
          </>
        }
      >
        <TagMultiSelect
          tags={tags}
          value={tagIds}
          onValueChange={setTagIds}
          label="Tags"
          placeholder="Selecionar tags"
          withFormFields={false}
          showToasts={false}
        />
      </ModalShell>
    </>
  );
}
