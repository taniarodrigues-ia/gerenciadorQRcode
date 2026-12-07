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
import { EditLinkButton } from "@/components/links/create-link-dialog";
import { DeleteLinkButton } from "@/components/links/delete-link-dialog";
import { LinkQrCodeButton } from "@/components/links/link-qr-dialog";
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
import { cn } from "@/lib/utils";

export type LinkRowModel = {
  link: LinkListItem;
  shortUrl: string;
  displayTitle: string;
};

const thClass =
  "relative px-4 py-3 text-left align-middle text-sm font-bold text-zinc-900 dark:text-zinc-100";
const tdClass =
  "max-w-0 px-4 py-3.5 align-middle text-sm text-zinc-700 dark:text-zinc-300";

const tableActionGroupClass =
  "inline-flex shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-zinc-600 dark:bg-zinc-900";

const tableActionButtonInGroupClass =
  "rounded-none border-0 shadow-none focus-visible:z-10";

const urlLinkClass =
  "block min-w-0 truncate font-mono text-[13px] leading-snug text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-400";

function ExpirationPill({ expiresAt }: { expiresAt: string | null }) {
  const { label, tone } = getExpirationDisplay(expiresAt);

  return (
    <span
      className={cn(
        "inline-flex max-w-full truncate rounded-full px-2.5 py-1 text-xs font-medium leading-snug",
        tone === "neutral" &&
          "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
        tone === "warning" &&
          "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
        tone === "danger" &&
          "bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200",
      )}
      title={label}
    >
      {label}
    </span>
  );
}

function TagsCell({ tags }: { tags: LinkListItem["tags"] }) {
  if (tags.length === 0) {
    return <span className="text-zinc-400 dark:text-zinc-500">—</span>;
  }

  const label = tags.map((tag) => tag.name).join(", ");

  return (
    <span
      className="block min-w-0 truncate text-zinc-700 dark:text-zinc-300"
      title={label}
    >
      {label}
    </span>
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

function LinkRowActions({
  link,
  shortUrl,
  displayTitle,
}: {
  link: LinkListItem;
  shortUrl: string;
  displayTitle: string;
}) {
  return (
    <div className="flex justify-center">
      <div className={tableActionGroupClass}>
        <LinkQrCodeButton
          displayTitle={displayTitle}
          shortUrl={shortUrl}
          compact
          className={tableActionButtonInGroupClass}
        />
        <EditLinkButton
          link={link}
          compact
          className={cn(
            tableActionButtonInGroupClass,
            "border-l border-zinc-200 dark:border-zinc-600",
          )}
        />
        <DeleteLinkButton
          link={link}
          compact
          className={cn(
            tableActionButtonInGroupClass,
            "border-l border-zinc-200 dark:border-zinc-600",
          )}
        />
      </div>
    </div>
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
    const alignCenter =
      column.id === "tags" ||
      column.id === "expiration" ||
      column.id === "actions";

    return (
      <th
        key={column.id}
        scope="col"
        className={cn(
          thClass,
          alignCenter && "text-center",
          column.id === "createdAt" && "whitespace-nowrap",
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
        className="w-full min-w-0 overflow-x-auto rounded-xl border border-zinc-200/90 bg-white shadow-sm ring-1 ring-black/[0.02] dark:border-zinc-700/90 dark:bg-zinc-900 dark:ring-white/[0.04]"
      >
        <table className="links-data-table w-full min-w-[62rem] table-fixed">
          <colgroup>
            <col className="w-12" />
            {LINKS_TABLE_COLUMN_CONFIG.map((column) => (
              <col
                key={column.id}
                style={{ width: `${columnWidths[column.id]}%` }}
              />
            ))}
          </colgroup>
          <thead className="bg-zinc-100/95 dark:bg-zinc-800/90">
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
                    "transition-colors hover:bg-zinc-50/90 dark:hover:bg-zinc-800/35",
                    rowSelected && "bg-zinc-100/80 dark:bg-zinc-800/50",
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
                    className={cn(
                      tdClass,
                      "truncate font-bold text-zinc-900 dark:text-zinc-100",
                    )}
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
                  <td className={cn(tdClass, "text-center")}>
                    <TagsCell tags={link.tags} />
                  </td>
                  <td className={cn(tdClass, "text-center")}>
                    <ExpirationPill expiresAt={link.expiresAt} />
                  </td>
                  <td
                    className={cn(
                      tdClass,
                      "max-w-none whitespace-nowrap tabular-nums text-zinc-600 dark:text-zinc-400",
                    )}
                    title={formatLinkDateTime(link.createdAt)}
                  >
                    {formatLinkDateTime(link.createdAt)}
                  </td>
                  <td
                    className={cn(
                      tdClass,
                      "max-w-none overflow-visible px-3 text-center",
                    )}
                  >
                    <LinkRowActions
                      link={link}
                      shortUrl={shortUrl}
                      displayTitle={displayTitle}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p id={hintId} className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Arraste a borda entre os títulos das colunas para ajustar a largura. O
        navegador guarda o último ajuste. Textos longos ficam em uma linha com
        reticências — passe o mouse para ver o conteúdo completo.
      </p>
    </section>
  );
}
