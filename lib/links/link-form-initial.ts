import type { LinkListItem } from "@/lib/links/list-links";
import { stripDestinationUrlForInput } from "@/lib/validations/link";

export type LinkFormInitial = {
  linkId: string;
  title: string;
  destinationHost: string;
  slug: string;
  tagIds: string[];
  expiresAt: string | null;
  isActive: boolean;
  inactiveDestinationHost: string;
  expiredDestinationHost: string;
};

export function linkToFormInitial(link: LinkListItem): LinkFormInitial {
  return {
    linkId: link.id,
    title: link.title?.trim() ?? "",
    destinationHost: stripDestinationUrlForInput(link.destinationUrl),
    slug: link.slug,
    tagIds: link.tags.map((tag) => tag.id),
    expiresAt: link.expiresAt,
    isActive: link.isActive,
    inactiveDestinationHost: link.inactiveDestinationUrl
      ? stripDestinationUrlForInput(link.inactiveDestinationUrl)
      : "",
    expiredDestinationHost: link.expiredDestinationUrl
      ? stripDestinationUrlForInput(link.expiredDestinationUrl)
      : "",
  };
}
