"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { deleteLink } from "@/app/actions/delete-link";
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
import type { LinkListItem } from "@/lib/links/list-links";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type DeleteLinkDialogContextValue = {
  openDeleteLink: (link: LinkListItem) => void;
};

const DeleteLinkDialogContext =
  createContext<DeleteLinkDialogContextValue | null>(null);

export function useDeleteLinkDialog() {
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

export function DeleteLinkDialogProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [link, setLink] = useState<LinkListItem | null>(null);
  const [isPending, startTransition] = useTransition();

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

  return (
    <DeleteLinkDialogContext.Provider value={{ openDeleteLink }}>
      {children}

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) closeDialog();
        }}
      >
        <DialogContent className="sm:max-w-md" showCloseButton={!isPending}>
          {link ? (
            <>
              <DialogHeader>
                <DialogTitle>Excluir link?</DialogTitle>
                <DialogDescription>
                  Esta ação não pode ser desfeita. O link curto{" "}
                  <span className="font-mono text-foreground">
                    /r/{link.slug}
                  </span>{" "}
                  deixará de funcionar.
                  {displayTitle ? (
                    <>
                      {" "}
                      Link:{" "}
                      <span className="font-medium text-foreground">
                        {displayTitle}
                      </span>
                      .
                    </>
                  ) : null}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="border-0 bg-transparent p-0 sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeDialog}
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
                  {isPending ? "Excluindo…" : "Excluir link"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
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
    <Button
      type="button"
      variant={tile ? "outline" : "destructive"}
      size="sm"
      onClick={() => openDeleteLink(link)}
      className={cn(
        tile
          ? cn(
              linkCardTileClassName(),
              "text-destructive hover:bg-destructive/10",
            )
          : linkTableActionClassName(),
        compact && "w-9 shrink-0 px-0",
        !tile &&
          "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20",
        className,
      )}
      aria-label="Excluir link"
      title="Excluir link"
    >
      <TrashIcon className="h-4 w-4 shrink-0" />
      {compact ? <span className="sr-only">Excluir</span> : "Excluir"}
    </Button>
  );
}
