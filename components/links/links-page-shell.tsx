"use client";

import { PageIntro } from "@/components/layout/page-intro";
import { CreateLinkDialogProvider } from "@/components/links/create-link-dialog";
import { DeleteLinkDialogProvider } from "@/components/links/delete-link-dialog";
import { DuplicateLinkDialogProvider } from "@/components/links/duplicate-link-dialog";
import { LinkQrDialogProvider } from "@/components/links/link-qr-dialog";
import { LinksList } from "@/components/links/links-list";
import { LinksSelectionProvider } from "@/components/links/links-selection-context";
import type { LinkListItem } from "@/lib/links/list-links";
import type { TagOption } from "@/components/forms/tag-multi-select";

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
};

export function LinksPageShell({
  links,
  tags,
  shortLinkPrefix,
  totalLabel,
  pagination,
  searchQuery,
  tagFilterIds,
}: LinksPageShellProps) {
  return (
    <CreateLinkDialogProvider tags={tags} shortLinkPrefix={shortLinkPrefix}>
      <LinkQrDialogProvider>
        <DuplicateLinkDialogProvider>
          <DeleteLinkDialogProvider>
            <div className="mx-auto flex w-full min-w-0 max-w-[88rem] flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
              <PageIntro title="Links" description={totalLabel} />

              <LinksSelectionProvider>
                <LinksList
                  key={`${searchQuery}|${tagFilterIds.join(",")}`}
                  links={links}
                  shortLinkPrefix={shortLinkPrefix}
                  emptyAction={
                    <p className="text-center text-sm text-muted-foreground">
                      Use{" "}
                      <span className="font-medium text-foreground">
                        Novo link
                      </span>{" "}
                      no menu lateral para cadastrar o primeiro.
                    </p>
                  }
                  pagination={pagination}
                  searchQuery={searchQuery}
                  tagFilterIds={tagFilterIds}
                  tags={tags}
                  openCreateDialog={false}
                />
              </LinksSelectionProvider>
            </div>
          </DeleteLinkDialogProvider>
        </DuplicateLinkDialogProvider>
      </LinkQrDialogProvider>
    </CreateLinkDialogProvider>
  );
}
