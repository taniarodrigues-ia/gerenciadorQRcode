"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { CreateLinkForm } from "@/components/forms/create-link-form";
import type { TagOption } from "@/components/forms/tag-multi-select";
import { linkToFormInitial } from "@/lib/links/link-form-initial";
import type { LinkListItem } from "@/lib/links/list-links";
import {
  linkCardTileClassName,
  linkTableActionClassName,
} from "@/components/links/link-action-ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EditLinkQrPanel } from "@/components/links/edit-link-qr-panel";
import { cn } from "@/lib/utils";
import { PencilIcon } from "lucide-react";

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

  const formKey =
    dialog?.kind === "edit" ? dialog.link.id : `create-${createFormKey}`;

  const initial =
    dialog?.kind === "edit" ? linkToFormInitial(dialog.link) : undefined;

  return (
    <CreateLinkDialogContext.Provider value={{ openCreateLink, openEditLink }}>
      {children}

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) closeDialog();
        }}
      >
        <DialogContent
          className={cn(
            "flex min-h-0 max-h-[min(92dvh,48rem)] max-w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[calc(100%-2rem)]",
            isEdit ? "sm:max-w-2xl" : "sm:max-w-lg",
          )}
        >
          {dialog ? (
            <>
              <DialogHeader className="shrink-0 space-y-1.5 border-b border-border px-4 pt-5 pr-12 pb-4 text-left sm:px-6 sm:pt-6 sm:pr-14">
                <DialogTitle className="text-xl font-semibold">
                  {isEdit ? "Editar link" : "Novo link para QR Code"}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                  {isEdit
                    ? "Atualize título, destino, slug, status, links alternativos, tags ou expiração deste link."
                    : "Cadastre o destino e o status. Após salvar, use Ver QR na listagem para imprimir o código."}
                </DialogDescription>
              </DialogHeader>
              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5">
                {isEdit && dialog.kind === "edit" ? (
                  <div className="mb-5">
                    <EditLinkQrPanel
                      shortUrl={`${shortLinkPrefix}${dialog.link.slug}`}
                      slug={dialog.link.slug}
                    />
                  </div>
                ) : null}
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
            </>
          ) : null}
        </DialogContent>
      </Dialog>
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
    <Button
      type="button"
      size="lg"
      className={cn("h-10 px-5", className)}
      onClick={openCreateLink}
    >
      {children}
    </Button>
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
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => openEditLink(link)}
      className={cn(
        tile ? linkCardTileClassName() : linkTableActionClassName(),
        compact && "w-9 shrink-0 px-0",
        className,
      )}
      aria-label={compact ? "Editar link" : undefined}
      title={compact ? "Editar link" : undefined}
    >
      <PencilIcon className="h-4 w-4 shrink-0" />
      {compact ? <span className="sr-only">Editar</span> : "Editar"}
    </Button>
  );
}
