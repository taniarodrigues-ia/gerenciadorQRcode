"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  CreateLinkButton,
  CreateLinkDialogProvider,
} from "@/components/links/create-link-dialog";
import { DeleteLinkDialogProvider } from "@/components/links/delete-link-dialog";
import { DuplicateLinkDialogProvider } from "@/components/links/duplicate-link-dialog";
import { LinkQrDialogProvider } from "@/components/links/link-qr-dialog";
import { LinksList } from "@/components/links/links-list";
import { LinksSelectionProvider } from "@/components/links/links-selection-context";
import type { LinkListItem } from "@/lib/links/list-links";
import type { TagOption } from "@/components/forms/tag-multi-select";
import { cn } from "@/lib/utils";

const navButtonBase =
  "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:focus-visible:ring-zinc-100/15";

type LinksPageShellProps = {
  links: LinkListItem[];
  tags: TagOption[];
  shortLinkPrefix: string;
  totalLabel: string;
  pagination: {
    page: number | null;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    paginationMode: "offset" | "cursor";
    hasPrevPage: boolean;
    hasNextPage: boolean;
    pageCursors: {
      first: { createdAt: string; id: string };
      last: { createdAt: string; id: string };
    } | null;
  };
  searchQuery: string;
  tagFilterIds: string[];
  defaultOpenCreate?: boolean;
};

export function LinksPageShell({
  links,
  tags,
  shortLinkPrefix,
  totalLabel,
  pagination,
  searchQuery,
  tagFilterIds,
  defaultOpenCreate = false,
}: LinksPageShellProps) {
  return (
    <CreateLinkDialogProvider
      tags={tags}
      shortLinkPrefix={shortLinkPrefix}
      defaultOpen={defaultOpenCreate}
    >
      <LinkQrDialogProvider>
        <DuplicateLinkDialogProvider>
          <DeleteLinkDialogProvider>
            <div className="min-h-full bg-white px-4 py-8 text-zinc-900 sm:px-8 sm:py-10 dark:bg-zinc-950 dark:text-zinc-100">
              <div className="mx-auto w-full min-w-0 max-w-[88rem]">
                <header className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
                      QR Link Manager
                    </p>
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                      Gerenciador de links com QR Code
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <ThemeToggle />
                    <nav
                      className="flex gap-2"
                      aria-label="Navegação principal"
                    >
                      <Link
                        href="/links"
                        className={cn(
                          navButtonBase,
                          "border border-zinc-200 bg-white text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
                        )}
                      >
                        Todos os links
                      </Link>
                    </nav>
                  </div>
                </header>

                <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                      Links criados
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      {totalLabel}
                    </p>
                  </div>
                  <CreateLinkButton className="self-start sm:self-center" />
                </div>

                <LinksSelectionProvider>
                  <LinksList
                    key={`${searchQuery}|${tagFilterIds.join(",")}`}
                    links={links}
                    shortLinkPrefix={shortLinkPrefix}
                    emptyAction={<CreateLinkButton />}
                    pagination={pagination}
                    searchQuery={searchQuery}
                    tagFilterIds={tagFilterIds}
                    tags={tags}
                    openCreateDialog={defaultOpenCreate}
                  />
                </LinksSelectionProvider>
              </div>
            </div>
          </DeleteLinkDialogProvider>
        </DuplicateLinkDialogProvider>
      </LinkQrDialogProvider>
    </CreateLinkDialogProvider>
  );
}
