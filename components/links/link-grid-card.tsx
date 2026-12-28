"use client";

import { useState } from "react";
import { EditLinkButton } from "@/components/links/create-link-dialog";
import { useDeleteLinkDialog } from "@/components/links/delete-link-dialog";
import { useDuplicateLinkDialog } from "@/components/links/duplicate-link-dialog";
import type { LinkRowModel } from "@/components/links/links-desktop-table";
import {
  linkCardFooterIconClassName,
  linkCardFooterQrClassName,
} from "@/components/links/link-action-ui";
import { useLinkQrDialog } from "@/components/links/link-qr-dialog";
import { LinkSelectCheckbox } from "@/components/links/link-select-checkbox";
import { useLinksSelection } from "@/components/links/links-selection-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatExpirationBadgeLabel,
  formatUrlHostPath,
} from "@/lib/links/format-link-display";
import {
  formatLinkDateTime,
  getExpirationDisplay,
} from "@/lib/links/link-status";
import {
  elevatedAccentCardClass,
  hoverTransitionClass,
  qrTheme3dClass,
  qrTheme3dOnHoverClass,
} from "@/lib/hover-surfaces";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import {
  CalendarIcon,
  CopyIcon,
  CopyPlusIcon,
  CornerDownRightIcon,
  ExternalLinkIcon,
  QrCodeIcon,
  Trash2Icon,
} from "lucide-react";

type LinkGridCardProps = LinkRowModel;

function CardCopyIconButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Link copiado.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="size-8 shrink-0 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
      onClick={handleCopy}
      aria-label={copied ? "Copiado" : "Copiar link curto"}
      title={copied ? "Copiado" : "Copiar"}
    >
      <CopyIcon className="size-4" />
    </Button>
  );
}

const linkCardFooterPrimaryClass = () =>
  cn(linkCardFooterQrClassName(), "w-full min-w-0");

function CardFooterCopyLinkButton({ shortUrl }: { shortUrl: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      toast.success("Link copiado.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={linkCardFooterPrimaryClass()}
      onClick={handleCopy}
    >
      <CopyIcon className="size-4 shrink-0" />
      {copied ? "Copiado!" : "Copiar Link"}
    </Button>
  );
}

function LinkClickCountField({ count }: { count: number }) {
  return (
    <div
      className={cn(
        "flex h-10 min-w-[5.25rem] flex-1 flex-col items-center justify-center rounded-xl border border-border/80 bg-background/90 px-3 text-center sm:max-w-[7rem] sm:flex-none",
        hoverTransitionClass,
        qrTheme3dOnHoverClass,
      )}
      title="Total de cliques no link curto (/r/slug)"
      aria-label={`${count} cliques no link curto`}
    >
      <span className="text-[10px] font-medium uppercase tracking-wide leading-none text-muted-foreground">
        Cliques
      </span>
      <span className="text-sm font-semibold tabular-nums leading-tight text-foreground">
        {count}
      </span>
    </div>
  );
}

function LinkGridCardFooter({ link, shortUrl, displayTitle }: LinkRowModel) {
  const { openLinkQr } = useLinkQrDialog();
  const { openDuplicateLink } = useDuplicateLinkDialog();
  const { openDeleteLink } = useDeleteLinkDialog();

  return (
    <footer className="space-y-2.5 border-t border-border/70 bg-muted/20 px-4 py-3">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={linkCardFooterPrimaryClass()}
          onClick={() => openLinkQr({ title: displayTitle, shortUrl })}
        >
          <QrCodeIcon className="size-4 shrink-0" />
          QR Code
        </Button>
        <CardFooterCopyLinkButton shortUrl={shortUrl} />
      </div>

      <div className="flex items-center gap-2">
        <LinkClickCountField count={link.clickCount} />
        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:flex-none">
          <EditLinkButton
            link={link}
            compact
            className={linkCardFooterIconClassName()}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={linkCardFooterIconClassName()}
            onClick={() => openDuplicateLink(link)}
            aria-label="Duplicar link"
            title="Duplicar link"
          >
            <CopyPlusIcon className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={cn(
              linkCardFooterIconClassName(),
              "text-destructive hover:border-destructive/35 hover:bg-destructive/10 hover:text-destructive",
            )}
            onClick={() => openDeleteLink(link)}
            aria-label="Excluir link"
            title="Excluir link"
          >
            <Trash2Icon className="size-4" />
          </Button>
        </div>
      </div>
    </footer>
  );
}

export function LinkGridCard({
  link,
  shortUrl,
  displayTitle,
}: LinkGridCardProps) {
  const { isSelected, toggle } = useLinksSelection();
  const selected = isSelected(link.id);
  const primaryTag = link.tags[0];
  const expirationTone = getExpirationDisplay(link.expiresAt).tone;
  const expirationLabel = formatExpirationBadgeLabel(link.expiresAt);
  const shortDisplay = formatUrlHostPath(shortUrl);
  const destinationDisplay = formatUrlHostPath(link.destinationUrl);

  return (
    <article
      className={cn(
        "link-grid-card group/link-card",
        elevatedAccentCardClass,
        "flex h-full min-w-0 flex-col overflow-hidden rounded-xl",
        selected &&
          "ring-2 ring-primary ring-offset-2 ring-offset-background dark:ring-zinc-100/20",
      )}
    >
      <div className="flex flex-1 flex-col gap-4 bg-gradient-to-b from-violet-50/55 to-transparent p-4 pb-3 dark:from-muted/25">
        <header className="relative flex gap-3 pr-9">
          <span
            className={cn(
              qrTheme3dClass,
              "qr-theme-3d-badge flex size-11 shrink-0 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-primary/15",
            )}
          >
            <QrCodeIcon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <h3
              className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-foreground"
              title={displayTitle}
            >
              {displayTitle}
            </h3>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarIcon
                className="size-3.5 shrink-0 opacity-80"
                aria-hidden
              />
              <time dateTime={link.createdAt}>
                {formatLinkDateTime(link.createdAt)}
              </time>
            </p>
          </div>
          <LinkSelectCheckbox
            checked={selected}
            onChange={() => toggle(link.id)}
            label={`Selecionar ${displayTitle}`}
            className="absolute top-0 right-0"
          />
        </header>

        <div className="link-grid-card-url-bar flex items-center gap-0.5 rounded-xl border border-border/70 bg-background/90 px-2 py-1.5 shadow-xs ring-1 ring-foreground/5 transition-[background-color,border-color,box-shadow] duration-200 group-hover/link-card:border-primary/20 group-hover/link-card:bg-background group-hover/link-card:shadow-sm">
          <span
            className="min-w-0 flex-1 truncate px-1 font-mono text-[13px] leading-6 text-foreground"
            title={shortUrl}
          >
            {shortDisplay}
          </span>
          <CardCopyIconButton text={shortUrl} />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-8 shrink-0 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            nativeButton={false}
            render={
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir link curto em nova aba"
              />
            }
          >
            <ExternalLinkIcon className="size-4" />
          </Button>
        </div>

        <p className="flex min-w-0 items-start gap-2 text-sm text-muted-foreground">
          <CornerDownRightIcon
            className="mt-0.5 size-4 shrink-0 opacity-70"
            aria-hidden
          />
          <a
            href={link.destinationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 truncate underline-offset-2 transition-colors hover:text-foreground hover:underline"
            title={link.destinationUrl}
          >
            {destinationDisplay}
          </a>
        </p>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          {primaryTag ? (
            <Badge
              variant="secondary"
              className="max-w-[58%] truncate rounded-full border-transparent bg-muted px-3 py-1 font-normal"
              title={link.tags.map((tag) => tag.name).join(", ")}
            >
              {link.tags.length > 1
                ? `${primaryTag.name} +${link.tags.length - 1}`
                : primaryTag.name}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="rounded-full px-3 py-1 font-normal text-muted-foreground"
            >
              Sem tag
            </Badge>
          )}
          <Badge
            variant={
              expirationTone === "danger"
                ? "destructive"
                : expirationTone === "warning"
                  ? "secondary"
                  : "outline"
            }
            className={cn(
              "max-w-[42%] truncate rounded-full px-3 py-1 font-normal",
              expirationTone === "warning" &&
                "border-amber-200/90 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100",
              expirationTone === "neutral" && "text-muted-foreground",
            )}
            title={expirationLabel}
          >
            {expirationLabel}
          </Badge>
        </div>
      </div>

      <LinkGridCardFooter
        link={link}
        shortUrl={shortUrl}
        displayTitle={displayTitle}
      />
    </article>
  );
}
