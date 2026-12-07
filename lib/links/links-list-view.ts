export const LINKS_LIST_VIEW_STORAGE_KEY = "qr-links-list-view:v1";

export type LinksListViewMode = "table" | "grid";

export function getDefaultLinksListView(): LinksListViewMode {
  return "table";
}

export function loadLinksListView(): LinksListViewMode {
  if (typeof window === "undefined") {
    return getDefaultLinksListView();
  }

  try {
    const raw = window.localStorage.getItem(LINKS_LIST_VIEW_STORAGE_KEY);
    if (raw === "table" || raw === "grid") return raw;
  } catch {
    // quota / modo privado
  }

  return getDefaultLinksListView();
}

export function saveLinksListView(mode: LinksListViewMode) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(LINKS_LIST_VIEW_STORAGE_KEY, mode);
  } catch {
    // quota / modo privado
  }
}
