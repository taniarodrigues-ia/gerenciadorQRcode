"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { bulkDeleteLinks } from "@/app/actions/bulk-delete-links";
import { bulkUpdateLinksTags } from "@/app/actions/bulk-update-links-tags";
import {
  TagMultiSelect,
  type TagOption,
} from "@/components/forms/tag-multi-select";
import { useLinksSelection } from "@/components/links/links-selection-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/lib/toast";
import { ChevronDownIcon, TagsIcon, Trash2Icon } from "lucide-react";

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
      <Card
        className="mb-4 border-primary/20 bg-primary/5 shadow-sm"
        role="region"
        aria-label="Ações em massa"
      >
        <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Badge variant="default" className="tabular-nums">
              {selectedCount}
            </Badge>
            {selectedCount === 1 ? "link selecionado" : "links selecionados"}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clear}
              disabled={isPending}
            >
              Limpar seleção
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button type="button" size="sm" disabled={isPending}>
                    Ações em massa
                    <ChevronDownIcon className="opacity-70" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => setTagsOpen(true)}>
                    <TagsIcon />
                    Alterar tags
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2Icon />
                    Excluir
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={deleteOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) closeDelete();
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton={!isPending}>
          <DialogHeader>
            <DialogTitle>Excluir links selecionados?</DialogTitle>
            <DialogDescription>
              Esta ação remove {selectedCount} link
              {selectedCount === 1 ? "" : "s"} permanentemente. Os QR Codes
              deixam de redirecionar. Confirme apenas se tiver certeza — não há
              como desfazer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-0 bg-transparent p-0 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeDelete}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
              disabled={isPending}
              className="bg-destructive text-white hover:bg-destructive/90 dark:text-white"
            >
              {isPending ? "Excluindo…" : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={tagsOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) closeTags();
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton={!isPending}>
          <DialogHeader>
            <DialogTitle>Alterar tags em massa</DialogTitle>
            <DialogDescription>
              As tags escolhidas substituem as tags atuais em {selectedCount}{" "}
              link{selectedCount === 1 ? "" : "s"}. Deixe vazio para remover
              todas as tags.
            </DialogDescription>
          </DialogHeader>
          <TagMultiSelect
            tags={tags}
            value={tagIds}
            onValueChange={setTagIds}
            label="Tags"
            placeholder="Selecionar tags"
            withFormFields={false}
            showToasts={false}
          />
          <DialogFooter className="border-0 bg-transparent p-0 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeTags}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={confirmTags} disabled={isPending}>
              {isPending ? "Salvando…" : "Aplicar tags"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
