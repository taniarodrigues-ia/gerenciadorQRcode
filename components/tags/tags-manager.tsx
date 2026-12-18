"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  CheckIcon,
  ExternalLinkIcon,
  PencilIcon,
  PlusIcon,
  TagIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { createTag, deleteTag, renameTag } from "@/app/actions/manage-tags";
import { PageIntro } from "@/components/layout/page-intro";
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
import { Input } from "@/components/ui/input";
import { buildLinksListHref } from "@/lib/links/links-list-url";
import {
  elevatedAccentCardClassName,
  hoverRowClass,
} from "@/lib/hover-surfaces";
import type { TagWithCount } from "@/lib/tags/list-tags-with-counts";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const TAG_NAME_MAX = 64;

function linkCountLabel(count: number) {
  if (count === 0) return "Nenhum link";
  return count === 1 ? "1 link" : `${count.toLocaleString("pt-BR")} links`;
}

type TagsManagerProps = {
  tags: TagWithCount[];
};

export function TagsManager({ tags }: TagsManagerProps) {
  const router = useRouter();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [tagToDelete, setTagToDelete] = useState<TagWithCount | null>(null);
  const [isCreating, startCreate] = useTransition();
  const [isRenaming, startRename] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  const totalLabel =
    tags.length === 1 ? "1 tag cadastrada" : `${tags.length} tags cadastradas`;

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) {
      toast.error("Informe o nome da tag.");
      return;
    }
    startCreate(async () => {
      const result = await createTag({ name });
      if (result.status === "success") {
        toast.success(`Tag “${name}” criada.`);
        setNewName("");
        router.refresh();
        return;
      }
      toast.error(result.message);
    });
  }

  function startEditing(tag: TagWithCount) {
    setEditingId(tag.id);
    setEditingName(tag.name);
  }

  function cancelEditing() {
    if (isRenaming) return;
    setEditingId(null);
    setEditingName("");
  }

  function handleRename(event: FormEvent<HTMLFormElement>, tag: TagWithCount) {
    event.preventDefault();
    const name = editingName.trim();
    if (!name) {
      toast.error("Informe o nome da tag.");
      return;
    }
    if (name === tag.name) {
      cancelEditing();
      return;
    }
    startRename(async () => {
      const result = await renameTag({ id: tag.id, name });
      if (result.status === "success") {
        toast.success(`Tag renomeada para “${name}”.`);
        setEditingId(null);
        setEditingName("");
        router.refresh();
        return;
      }
      toast.error(result.message);
    });
  }

  function confirmDelete() {
    if (!tagToDelete) return;
    const target = tagToDelete;
    startDelete(async () => {
      const result = await deleteTag(target.id);
      if (result.status === "success") {
        toast.success(`Tag “${target.name}” excluída.`);
        setTagToDelete(null);
        router.refresh();
        return;
      }
      toast.error(result.message);
    });
  }

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      <PageIntro
        title="Tags"
        description={`Organize seus links por categoria. ${totalLabel}.`}
      />

      <Card
        className={cn(
          elevatedAccentCardClassName(),
          "ring-0 [--card-spacing:--spacing(5)]",
        )}
      >
        <CardContent className="space-y-5 py-5">
          <form
            onSubmit={handleCreate}
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <label htmlFor="new-tag-name" className="sr-only">
              Nome da nova tag
            </label>
            <Input
              id="new-tag-name"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="Nome da nova tag (ex.: Black Friday)"
              maxLength={TAG_NAME_MAX}
              disabled={isCreating}
              className="h-9 sm:flex-1"
              autoComplete="off"
            />
            <Button
              type="submit"
              size="lg"
              disabled={isCreating || !newName.trim()}
            >
              <PlusIcon />
              {isCreating ? "Criando…" : "Criar tag"}
            </Button>
          </form>

          {tags.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-10 text-center">
              <TagIcon className="size-6 text-muted-foreground" />
              <p className="text-sm font-medium">Nenhuma tag ainda</p>
              <p className="text-sm text-muted-foreground">
                Crie a primeira tag acima para classificar seus links.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
              {tags.map((tag) => {
                const isEditing = editingId === tag.id;

                return (
                  <li
                    key={tag.id}
                    className={cn(
                      hoverRowClass,
                      "flex min-h-14 flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3",
                    )}
                  >
                    {isEditing ? (
                      <form
                        onSubmit={(event) => handleRename(event, tag)}
                        className="flex w-full items-center gap-2"
                      >
                        <label htmlFor={`tag-${tag.id}`} className="sr-only">
                          Novo nome da tag {tag.name}
                        </label>
                        <Input
                          id={`tag-${tag.id}`}
                          value={editingName}
                          onChange={(event) =>
                            setEditingName(event.target.value)
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Escape") cancelEditing();
                          }}
                          maxLength={TAG_NAME_MAX}
                          disabled={isRenaming}
                          className="h-9 flex-1"
                          autoFocus
                          autoComplete="off"
                        />
                        <Button
                          type="submit"
                          size="icon-lg"
                          disabled={isRenaming || !editingName.trim()}
                          aria-label="Salvar nome"
                          title="Salvar nome"
                        >
                          <CheckIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-lg"
                          onClick={cancelEditing}
                          disabled={isRenaming}
                          aria-label="Cancelar edição"
                          title="Cancelar edição"
                        >
                          <XIcon />
                        </Button>
                      </form>
                    ) : (
                      <>
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <TagIcon className="size-4 shrink-0 text-primary" />
                          <span className="truncate font-medium">
                            {tag.name}
                          </span>
                          <Badge variant="secondary" className="tabular-nums">
                            {linkCountLabel(tag.linkCount)}
                          </Badge>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            nativeButton={false}
                            render={
                              <Link
                                href={buildLinksListHref({ tagIds: [tag.id] })}
                              />
                            }
                            aria-disabled={tag.linkCount === 0}
                            className={cn(
                              tag.linkCount === 0 &&
                                "pointer-events-none opacity-50",
                            )}
                          >
                            <ExternalLinkIcon />
                            Ver links
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => startEditing(tag)}
                          >
                            <PencilIcon />
                            Renomear
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setTagToDelete(tag)}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2Icon />
                            Excluir
                          </Button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={tagToDelete !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isDeleting) setTagToDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton={!isDeleting}>
          {tagToDelete ? (
            <>
              <DialogHeader>
                <DialogTitle>Excluir tag?</DialogTitle>
                <DialogDescription>
                  A tag{" "}
                  <span className="font-medium text-foreground">
                    {tagToDelete.name}
                  </span>{" "}
                  será removida.{" "}
                  {tagToDelete.linkCount > 0
                    ? `Ela sai de ${linkCountLabel(tagToDelete.linkCount).toLowerCase()}, mas os links e os QR Codes continuam funcionando.`
                    : "Nenhum link usa esta tag."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="border-0 bg-transparent p-0 sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTagToDelete(null)}
                  disabled={isDeleting}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="bg-destructive text-white hover:bg-destructive/90 dark:text-white"
                >
                  {isDeleting ? "Excluindo…" : "Excluir tag"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
