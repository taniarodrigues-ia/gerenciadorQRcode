"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  LinkSelectAllCheckbox,
  LinkSelectCheckbox,
} from "@/components/links/link-select-checkbox";
import { useLinksSelection } from "@/components/links/links-selection-context";
import { LinkRowActionsMenu } from "@/components/links/link-row-actions-menu";
import type { LinkListItem } from "@/lib/links/list-links";
import {
  getDefaultLinksTableColumnWidths,
  LINKS_TABLE_COLUMN_CONFIG,
  loadLinksTableColumnWidths,
  resizeAdjacentColumns,
  saveLinksTableColumnWidths,
  type LinksTableColumnId,
  type LinksTableColumnWidths,
} from "@/lib/links/links-table-columns";
import {
  formatLinkDateTime,
  getExpirationDisplay,
} from "@/lib/links/link-status";
import { Badge } from "@/components/ui/badge";
import {
  elevatedAccentCardClassName,
  hoverRowClass,
  hoverTransitionClass,
} from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

export type LinkRowModel = {
  link: LinkListItem;
  shortUrl: string;
  displayTitle: string;
};

const thClass =
  "relative px-3 py-3 text-left align-middle text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-4";
const tdClass =
  "px-3 py-3 text-left align-middle text-sm text-foreground sm:px-4";
const tdTruncateClass = "max-w-0 min-w-0 truncate";
const tdFitClass = "whitespace-nowrap";

const urlLinkClass =
  "hover-highlight-link block min-w-0 truncate rounded-md px-1 py-0.5 font-mono text-xs leading-snug text-muted-foreground underline-offset-2 hover:underline";

function ExpirationPill({ expiresAt }: { expiresAt: string | null }) {
  const { label, tone } = getExpirationDisplay(expiresAt);
  const truncateLabel = label.length > 22;

  return (
    <Badge
      variant={
        tone === "danger"
          ? "destructive"
          : tone === "warning"
            ? "secondary"
            : "outline"
      }
      className={cn(
        "max-w-full font-normal",
        truncateLabel ? "truncate" : "whitespace-nowrap",
        tone === "warning" &&
          "border-amber-300/80 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100",
        tone === "neutral" && "text-muted-foreground",
      )}
      title={label}
    >
      {label}
    </Badge>
  );
}

function TagsCell({ tags }: { tags: LinkListItem["tags"] }) {
  if (tags.length === 0) {
    return (
      <Badge variant="outline" className="font-normal text-muted-foreground">
        Sem tag
      </Badge>
    );
  }

  const visible = tags.slice(0, 2);
  const rest = tags.length - visible.length;
  const allNames = tags.map((tag) => tag.name).join(", ");

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1" title={allNames}>
      {visible.map((tag) => (
        <Badge
          key={tag.id}
          variant="secondary"
          className="max-w-[6.5rem] truncate font-normal"
        >
          {tag.name}
        </Badge>
      ))}
      {rest > 0 ? (
        <Badge variant="outline" className="font-normal tabular-nums">
          +{rest}
        </Badge>
      ) : null}
    </div>
  );
}

function ExternalUrlLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={urlLinkClass}
      title={children}
    >
      {children}
    </a>
  );
}

type ColumnResizeHandleProps = {
  label: string;
  onResizeStart: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onResizePointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onResizeEnd: (event: ReactPointerEvent<HTMLButtonElement>) => void;
};

function ColumnResizeHandle({
  label,
  onResizeStart,
  onResizePointerMove,
  onResizeEnd,
}: ColumnResizeHandleProps) {
  return (
    <button
      type="button"
      aria-label={`Redimensionar coluna ${label}`}
      onPointerDown={onResizeStart}
      onPointerMove={onResizePointerMove}
      onPointerUp={onResizeEnd}
      onPointerCancel={onResizeEnd}
      className="absolute top-0 right-0 z-10 h-full w-2 translate-x-1/2 cursor-col-resize touch-none border-0 bg-transparent p-0 after:absolute after:inset-y-2 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-zinc-300/80 after:content-[''] hover:after:bg-zinc-500 dark:after:bg-zinc-500 dark:hover:after:bg-zinc-300"
    />
  );
}

type LinksDesktopTableProps = {
  rows: LinkRowModel[];
  className?: string;
};

function usePageSelection(linkIds: string[]) {
  const { isSelected, toggle, setMany, selectedIds } = useLinksSelection();

  const selectedOnPage = useMemo(
    () => linkIds.filter((id) => selectedIds.has(id)).length,
    [linkIds, selectedIds],
  );

  const allSelected = linkIds.length > 0 && selectedOnPage === linkIds.length;
  const someSelected = selectedOnPage > 0 && !allSelected;

  return {
    isSelected,
    toggle,
    allSelected,
    someSelected,
    setPageSelected: (selected: boolean) => setMany(linkIds, selected),
  };
}

export function LinksDesktopTable({ rows, className }: LinksDesktopTableProps) {
  const pageLinkIds = useMemo(() => rows.map((row) => row.link.id), [rows]);
  const pageSelection = usePageSelection(pageLinkIds);

  const tableWrapRef = useRef<HTMLDivElement>(null);
  const [columnWidths, setColumnWidths] = useState<LinksTableColumnWidths>(
    getDefaultLinksTableColumnWidths,
  );
  const [widthsHydrated, setWidthsHydrated] = useState(false);

  const resizeRef = useRef<{
    leftId: LinksTableColumnId;
    rightId: LinksTableColumnId;
    startX: number;
    startWidths: LinksTableColumnWidths;
    tableWidth: number;
  } | null>(null);
  const columnWidthsRef = useRef(columnWidths);

  const hintId = useId();

  useEffect(() => {
    columnWidthsRef.current = columnWidths;
  }, [columnWidths]);

  useEffect(() => {
    const loaded = loadLinksTableColumnWidths();
    columnWidthsRef.current = loaded;
    // Hidratação de localStorage só existe no cliente após o mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- uma vez por sessão
    setColumnWidths(loaded);
    setWidthsHydrated(true);
  }, []);

  useEffect(() => {
    if (!widthsHydrated) return;
    saveLinksTableColumnWidths(columnWidths);
  }, [columnWidths, widthsHydrated]);

  const beginResize = useCallback(
    (
      leftId: LinksTableColumnId,
      rightId: LinksTableColumnId,
      event: ReactPointerEvent<HTMLButtonElement>,
    ) => {
      const tableWidth = tableWrapRef.current?.clientWidth ?? 1;
      resizeRef.current = {
        leftId,
        rightId,
        startX: event.clientX,
        startWidths: columnWidths,
        tableWidth,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [columnWidths],
  );

  const onResizePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      const session = resizeRef.current;
      if (!session) return;

      const deltaPx = event.clientX - session.startX;
      const deltaPercent = (deltaPx / session.tableWidth) * 100;

      setColumnWidths(
        resizeAdjacentColumns(
          session.startWidths,
          session.leftId,
          session.rightId,
          deltaPercent,
        ),
      );
    },
    [],
  );

  const endResize = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!resizeRef.current) return;
      resizeRef.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
      if (widthsHydrated) {
        saveLinksTableColumnWidths(columnWidthsRef.current);
      }
    },
    [widthsHydrated],
  );

  const headerCells = LINKS_TABLE_COLUMN_CONFIG.map((column, index) => {
    const isLast = index === LINKS_TABLE_COLUMN_CONFIG.length - 1;
    const alignCenter = column.id === "actions" || column.id === "clicks";

    return (
      <th
        key={column.id}
        scope="col"
        className={cn(
          thClass,
          alignCenter && "text-center",
          (column.id === "createdAt" || column.id === "clicks") &&
            "whitespace-nowrap",
        )}
        style={{ width: `${columnWidths[column.id]}%` }}
      >
        {column.label}
        {!isLast ? (
          <ColumnResizeHandle
            label={column.label}
            onResizeStart={(event) =>
              beginResize(
                column.id,
                LINKS_TABLE_COLUMN_CONFIG[index + 1]!.id,
                event,
              )
            }
            onResizePointerMove={onResizePointerMove}
            onResizeEnd={endResize}
          />
        ) : null}
      </th>
    );
  });

  return (
    <section
      className={cn("min-w-0", className)}
      aria-label="Tabela de links"
      aria-describedby={hintId}
    >
      <div
        ref={tableWrapRef}
        className={cn(
          elevatedAccentCardClassName(),
          "w-full min-w-0 overflow-x-auto rounded-xl text-card-foreground ring-0",
        )}
      >
        <table className="links-data-table w-full min-w-[70rem] table-fixed">
          <colgroup>
            <col className="w-12" />
            {LINKS_TABLE_COLUMN_CONFIG.map((column) => (
              <col
                key={column.id}
                style={{ width: `${columnWidths[column.id]}%` }}
              />
            ))}
          </colgroup>
          <thead className="bg-muted/80">
            <tr>
              <th scope="col" className="w-12 px-3 py-3 text-center">
                <LinkSelectAllCheckbox
                  linkIds={pageLinkIds}
                  checked={pageSelection.allSelected}
                  indeterminate={pageSelection.someSelected}
                  onToggleAll={pageSelection.setPageSelected}
                />
              </th>
              {headerCells}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ link, shortUrl, displayTitle }) => {
              const rowSelected = pageSelection.isSelected(link.id);

              return (
                <tr
                  key={link.id}
                  className={cn(
                    hoverTransitionClass,
                    hoverRowClass,
                    rowSelected && "bg-muted/55",
                  )}
                >
                  <td className="w-12 px-3 py-3.5 text-center align-middle">
                    <LinkSelectCheckbox
                      checked={rowSelected}
                      onChange={() => pageSelection.toggle(link.id)}
                      label={`Selecionar ${displayTitle}`}
                    />
                  </td>
                  <td
                    className={cn(tdClass, tdTruncateClass, "font-semibold")}
                    title={displayTitle}
                  >
                    {displayTitle}
                  </td>
                  <td className={tdClass}>
                    <ExternalUrlLink href={shortUrl}>
                      {shortUrl}
                    </ExternalUrlLink>
                  </td>
                  <td className={tdClass}>
                    <ExternalUrlLink href={link.destinationUrl}>
                      {link.destinationUrl}
                    </ExternalUrlLink>
                  </td>
                  <td className={cn(tdClass, tdTruncateClass)}>
                    <TagsCell tags={link.tags} />
                  </td>
                  <td className={cn(tdClass, "min-w-0")}>
                    <ExpirationPill expiresAt={link.expiresAt} />
                  </td>
                  <td
                    className={cn(
                      tdClass,
                      tdFitClass,
                      "text-center text-sm font-medium tabular-nums text-foreground",
                    )}
                    title={`${link.clickCount} clique${link.clickCount === 1 ? "" : "s"} no link curto`}
                  >
                    {link.clickCount}
                  </td>
                  <td
                    className={cn(
                      tdClass,
                      tdFitClass,
                      "text-xs tabular-nums text-muted-foreground",
                    )}
                    title={formatLinkDateTime(link.createdAt)}
                  >
                    {formatLinkDateTime(link.createdAt)}
                  </td>
                  <td
                    className={cn(
                      tdClass,
                      tdFitClass,
                      "overflow-visible px-2 text-center sm:px-2",
                    )}
                  >
                    <div className="flex justify-center">
                      <LinkRowActionsMenu
                        link={link}
                        shortUrl={shortUrl}
                        displayTitle={displayTitle}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p id={hintId} className="mt-2 text-xs text-muted-foreground">
        Arraste a borda entre os títulos das colunas para ajustar a largura. O
        navegador guarda o último ajuste. Textos longos ficam em uma linha com
        reticências — passe o mouse para ver o conteúdo completo.
      </p>
    </section>
  );
}
