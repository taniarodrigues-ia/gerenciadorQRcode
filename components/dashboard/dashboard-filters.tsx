"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useOptimistic,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useIsApplePlatform } from "@/hooks/use-is-apple-platform";
import { FilterIcon, Loader2Icon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDayLabel } from "@/lib/dashboard/day-label";
import {
  applyDashboardFilterClick,
  buildDashboardHref,
  clearDashboardChartFilters,
  hasDashboardChartFilters,
  removeDashboardFilterValue,
  type DashboardFilterDimension,
  type DashboardFilters,
  type LinkStatus,
} from "@/lib/dashboard/dashboard-filters";
import type { DashboardPeriod } from "@/lib/dashboard/dashboard-period";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<LinkStatus, string> = {
  sem_expiracao: "Sem expiração",
  ativo: "Expiração futura",
  expirado: "Expirados",
};

type DashboardFiltersContextValue = {
  /** Filtros já com o clique mais recente (atualiza antes do servidor responder). */
  filters: DashboardFilters;
  pending: boolean;
  enabled: boolean;
  select: (
    dimension: DashboardFilterDimension,
    value: string,
    additive: boolean,
  ) => void;
  remove: (dimension: DashboardFilterDimension, value: string) => void;
  /** Limpa os filtros dos gráficos (o período continua). */
  clear: () => void;
  setPeriod: (period: DashboardPeriod) => void;
  isSelected: (dimension: DashboardFilterDimension, value: string) => boolean;
  /** true se a dimensão tem algum valor escolhido (os outros itens ficam apagados). */
  hasSelection: (dimension: DashboardFilterDimension) => boolean;
};

const DashboardFiltersContext =
  createContext<DashboardFiltersContextValue | null>(null);

export function useDashboardFilters() {
  const value = useContext(DashboardFiltersContext);
  if (!value) {
    throw new Error(
      "useDashboardFilters deve ser usado dentro de DashboardFiltersProvider",
    );
  }
  return value;
}

export function DashboardFiltersProvider({
  filters: serverFilters,
  enabled,
  children,
}: {
  filters: DashboardFilters;
  enabled: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [filters, setOptimisticFilters] = useOptimistic(serverFilters);

  const navigate = useCallback(
    (next: DashboardFilters) => {
      startTransition(() => {
        setOptimisticFilters(next);
        router.replace(buildDashboardHref(next), { scroll: false });
      });
    },
    [router, setOptimisticFilters],
  );

  const value = useMemo<DashboardFiltersContextValue>(
    () => ({
      filters,
      pending,
      enabled,
      select: (dimension, item, additive) => {
        if (!enabled) return;
        navigate(applyDashboardFilterClick(filters, dimension, item, additive));
      },
      remove: (dimension, item) =>
        navigate(removeDashboardFilterValue(filters, dimension, item)),
      clear: () => navigate(clearDashboardChartFilters(filters)),
      setPeriod: (period) => navigate({ ...filters, days: [], period }),
      isSelected: (dimension, item) =>
        (filters[dimension] as string[]).includes(item),
      hasSelection: (dimension) => filters[dimension].length > 0,
    }),
    [filters, pending, enabled, navigate],
  );

  return (
    <DashboardFiltersContext.Provider value={value}>
      {children}
    </DashboardFiltersContext.Provider>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 py-0.5 pr-1 pl-2.5 text-xs font-medium text-foreground">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover filtro ${label}`}
        className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-primary/15 hover:text-foreground"
      >
        <XIcon className="size-3" />
      </button>
    </span>
  );
}

/** Faixa acima dos gráficos: filtros ativos, “Limpar filtros” e a dica de uso. */
export function DashboardFilterBar({
  tagNames,
}: {
  tagNames: Record<string, string>;
}) {
  const { filters, pending, enabled, remove, clear } = useDashboardFilters();
  const isApple = useIsApplePlatform();
  const active = hasDashboardChartFilters(filters);

  if (!enabled) return null;

  return (
    <div
      className={cn(
        "mb-4 flex min-h-10 flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors",
        active
          ? "border-primary/30 bg-primary/5"
          : "border-dashed border-border text-muted-foreground",
      )}
      role="region"
      aria-label="Filtros do dashboard"
      aria-live="polite"
    >
      {pending ? (
        <Loader2Icon
          className="size-4 shrink-0 animate-spin text-primary"
          aria-label="Atualizando"
        />
      ) : (
        <FilterIcon
          className={cn(
            "size-4 shrink-0",
            active ? "text-primary" : "text-muted-foreground",
          )}
          aria-hidden
        />
      )}

      {active ? (
        <>
          <span className="font-medium text-foreground">Filtrando por:</span>
          {filters.days.map((day) => (
            <FilterChip
              key={`dia-${day}`}
              label={`Dia ${formatDayLabel(day)}`}
              onRemove={() => remove("days", day)}
            />
          ))}
          {filters.statuses.map((status) => (
            <FilterChip
              key={`status-${status}`}
              label={STATUS_LABELS[status]}
              onRemove={() => remove("statuses", status)}
            />
          ))}
          {filters.tagIds.map((tagId) => (
            <FilterChip
              key={`tag-${tagId}`}
              label={`Tag ${tagNames[tagId] ?? "…"}`}
              onRemove={() => remove("tagIds", tagId)}
            />
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clear}
            className="ml-auto h-7 gap-1.5"
          >
            <XIcon className="size-3.5" />
            Limpar filtros
          </Button>
        </>
      ) : (
        <span>
          Clique num dia, status ou tag para filtrar o dashboard. Segure{" "}
          <kbd className="rounded border border-border bg-muted px-1 font-sans">
            {isApple ? "⌘ Cmd" : "Ctrl"}
          </kbd>{" "}
          e clique para escolher vários.
        </span>
      )}
    </div>
  );
}
