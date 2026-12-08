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
import { duplicateLink } from "@/app/actions/duplicate-link";
import { linkCardTileClassName } from "@/components/links/link-action-ui";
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

type DuplicateLinkDialogContextValue = {
  openDuplicateLink: (link: LinkListItem) => void;
};

const DuplicateLinkDialogContext =
  createContext<DuplicateLinkDialogContextValue | null>(null);

export function useDuplicateLinkDialog() {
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

export function DuplicateLinkDialogProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [link, setLink] = useState<LinkListItem | null>(null);
  const [isPending, startTransition] = useTransition();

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

  return (
    <DuplicateLinkDialogContext.Provider value={{ openDuplicateLink }}>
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
                <DialogTitle>Duplicar link?</DialogTitle>
                <DialogDescription>
                  Será criado um novo link com o mesmo destino, tags e expiração
                  de{" "}
                  <span className="font-medium text-foreground">
                    {displayTitle}
                  </span>
                  . O slug será novo (novo QR Code); o título ganha{" "}
                  <span className="font-medium text-foreground">(cópia)</span>.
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
                  onClick={confirmDuplicate}
                  disabled={isPending}
                >
                  {isPending ? "Duplicando…" : "Duplicar link"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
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
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => openDuplicateLink(link)}
      className={cn(linkCardTileClassName(), className)}
      aria-label="Duplicar link"
      title="Duplicar link"
    >
      <CopyIcon className="h-3.5 w-3.5 shrink-0" />
      Duplicar
    </Button>
  );
}
