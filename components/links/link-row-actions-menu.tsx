"use client";

import { useCreateLinkDialog } from "@/components/links/create-link-dialog";
import { useDeleteLinkDialog } from "@/components/links/delete-link-dialog";
import { useDuplicateLinkDialog } from "@/components/links/duplicate-link-dialog";
import { useLinkQrDialog } from "@/components/links/link-qr-dialog";
import type { LinkListItem } from "@/lib/links/list-links";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CopyIcon,
  MoreHorizontalIcon,
  PencilIcon,
  QrCodeIcon,
  Trash2Icon,
} from "lucide-react";

type LinkRowActionsMenuProps = {
  link: LinkListItem;
  shortUrl: string;
  displayTitle: string;
};

export function LinkRowActionsMenu({
  link,
  shortUrl,
  displayTitle,
}: LinkRowActionsMenuProps) {
  const { openLinkQr } = useLinkQrDialog();
  const { openEditLink } = useCreateLinkDialog();
  const { openDuplicateLink } = useDuplicateLinkDialog();
  const { openDeleteLink } = useDeleteLinkDialog();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={`Ações para ${displayTitle}`}
          >
            <MoreHorizontalIcon />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate font-normal">
            {displayTitle}
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => openLinkQr({ title: displayTitle, shortUrl })}
          >
            <QrCodeIcon />
            Ver QR Code
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openEditLink(link)}>
            <PencilIcon />
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openDuplicateLink(link)}>
            <CopyIcon />
            Duplicar
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => openDeleteLink(link)}
          >
            <Trash2Icon />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
