"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type LinksSelectionContextValue = {
  selectedIds: ReadonlySet<string>;
  selectedCount: number;
  isSelected: (linkId: string) => boolean;
  toggle: (linkId: string) => void;
  setMany: (linkIds: string[], selected: boolean) => void;
  clear: () => void;
};

const LinksSelectionContext = createContext<LinksSelectionContextValue | null>(
  null,
);

export function LinksSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const toggle = useCallback((linkId: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(linkId)) {
        next.delete(linkId);
      } else {
        next.add(linkId);
      }
      return next;
    });
  }, []);

  const setMany = useCallback((linkIds: string[], selected: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const id of linkIds) {
        if (selected) {
          next.add(id);
        } else {
          next.delete(id);
        }
      }
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const isSelected = useCallback(
    (linkId: string) => selectedIds.has(linkId),
    [selectedIds],
  );

  const value = useMemo(
    () => ({
      selectedIds,
      selectedCount: selectedIds.size,
      isSelected,
      toggle,
      setMany,
      clear,
    }),
    [selectedIds, isSelected, toggle, setMany, clear],
  );

  return (
    <LinksSelectionContext.Provider value={value}>
      {children}
    </LinksSelectionContext.Provider>
  );
}

export function useLinksSelection() {
  const value = useContext(LinksSelectionContext);
  if (!value) {
    throw new Error(
      "useLinksSelection deve ser usado dentro de LinksSelectionProvider",
    );
  }
  return value;
}
