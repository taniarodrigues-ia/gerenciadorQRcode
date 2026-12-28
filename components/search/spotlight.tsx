"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useIsApplePlatform } from "@/hooks/use-is-apple-platform";
import {
  CirclePlusIcon,
  LayoutDashboardIcon,
  TagsIcon,
  Link2Icon,
  ListIcon,
  Loader2Icon,
  MousePointerClickIcon,
  SearchIcon,
} from "lucide-react";
import type {
  SpotlightLinkResult,
  SpotlightSearchResponse,
} from "@/app/api/links/search/route";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatUrlHostPath } from "@/lib/links/format-link-display";
import { buildLinksListHref } from "@/lib/links/links-list-url";
import { getLinkExpirationStatus } from "@/lib/links/link-status";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 200;

type SpotlightContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const SpotlightContext = createContext<SpotlightContextValue | null>(null);

export function useSpotlight() {
  const value = useContext(SpotlightContext);
  if (!value) {
    throw new Error("useSpotlight deve ser usado dentro de SpotlightProvider");
  }
  return value;
}

function Kbd({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "pointer-events-none inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

type SearchState = {
  query: string;
  items: SpotlightLinkResult[];
  totalCount: number;
  error: string | null;
};

function useSpotlightSearch(
  query: string,
  enabled: boolean,
  onResult?: (result: SearchState) => void,
) {
  const [state, setState] = useState<SearchState | null>(null);
  const onResultRef = useRef(onResult);
  useEffect(() => {
    onResultRef.current = onResult;
  });
  const trimmed = query.trim();

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const timer = window.setTimeout(
      async () => {
        try {
          const response = await fetch(
            `/api/links/search?${new URLSearchParams({ q: trimmed })}`,
            { signal: controller.signal, cache: "no-store" },
          );
          const body = (await response.json()) as SpotlightSearchResponse;
          const result: SearchState = {
            query: trimmed,
            items: body.data?.items ?? [],
            totalCount: body.data?.totalCount ?? 0,
            error: body.error?.message ?? null,
          };
          setState(result);
          onResultRef.current?.(result);
        } catch (err) {
          if (controller.signal.aborted) return;
          setState({
            query: trimmed,
            items: [],
            totalCount: 0,
            error:
              err instanceof Error
                ? err.message
                : "Não foi possível buscar os links.",
          });
        }
      },
      trimmed ? SEARCH_DEBOUNCE_MS : 0,
    );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, enabled]);

  const loading = enabled && state?.query !== trimmed;
  return { state, loading };
}

function SpotlightLinkItem({
  link,
  onSelect,
}: {
  link: SpotlightLinkResult;
  onSelect: () => void;
}) {
  const expired = getLinkExpirationStatus(link.expiresAt) === "expired";
  const title = link.title?.trim() || link.slug;

  return (
    <CommandItem value={`link:${link.id}`} onSelect={onSelect} className="py-2">
      <Link2Icon className="text-muted-foreground" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-medium">{title}</span>
        <span className="truncate text-xs text-muted-foreground">
          /r/{link.slug} → {formatUrlHostPath(link.destinationUrl)}
        </span>
      </div>
      {expired ? (
        <span className="shrink-0 rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
          Expirado
        </span>
      ) : null}
      {link.tags.length > 0 ? (
        <span className="hidden shrink-0 truncate text-[11px] text-muted-foreground sm:inline sm:max-w-32">
          {link.tags.map((tag) => tag.name).join(", ")}
        </span>
      ) : null}
    </CommandItem>
  );
}

function SpotlightDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const trimmed = query.trim();

  const go = useCallback(
    (href: string) => {
      onOpenChange(false);
      setQuery("");
      router.push(href);
    },
    [onOpenChange, router],
  );

  // Enter antes de a busca responder: espera os resultados e abre o primeiro.
  const pendingEnterForRef = useRef<string | null>(null);
  const { state, loading } = useSpotlightSearch(query, open, (result) => {
    if (pendingEnterForRef.current !== result.query) return;
    pendingEnterForRef.current = null;
    const first = result.items[0];
    if (first) go(buildLinksListHref({ q: first.slug }));
  });

  const items = state?.items ?? [];
  const linksHeading = trimmed ? "Links" : "Links recentes";

  // A seleção volta para o primeiro resultado sempre que chega uma nova busca.
  const resultsKey = state
    ? `${state.query}|${items.map((i) => i.id).join(",")}`
    : "";
  const [selection, setSelection] = useState({ forResults: "", value: "" });
  const defaultValue = items[0] ? `link:${items[0].id}` : "nav:novo";
  const selectedValue =
    selection.forResults === resultsKey ? selection.value : defaultValue;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="top-[15%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Buscar links</DialogTitle>
        <DialogDescription className="sr-only">
          Busque por título, slug, destino, tag, data de criação (dd/mm/aaaa) ou
          “sem expiração”.
        </DialogDescription>
        <Command
          shouldFilter={false}
          loop
          value={selectedValue}
          onValueChange={(value) =>
            setSelection({ forResults: resultsKey, value })
          }
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              loading &&
              selectedValue.startsWith("link:")
            ) {
              event.preventDefault();
              pendingEnterForRef.current = trimmed;
            }
          }}
          className="rounded-none! p-0"
        >
          <div className="relative border-b border-border p-2">
            <CommandInput
              value={query}
              onValueChange={setQuery}
              placeholder="Buscar links ou executar um comando…"
              aria-label="Buscar links"
            />
            {loading ? (
              <Loader2Icon
                aria-hidden
                className="absolute top-1/2 right-4 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
              />
            ) : null}
          </div>

          <CommandList className="max-h-[min(60vh,26rem)] p-1">
            <CommandGroup heading={linksHeading}>
              {items.map((link) => (
                <SpotlightLinkItem
                  key={link.id}
                  link={link}
                  onSelect={() => go(buildLinksListHref({ q: link.slug }))}
                />
              ))}
              {state && !loading && items.length === 0 ? (
                <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                  {state.error
                    ? state.error
                    : trimmed
                      ? `Nenhum link encontrado para “${trimmed}”.`
                      : "Nenhum link cadastrado ainda."}
                </p>
              ) : null}
              {!state && loading ? (
                <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                  Buscando…
                </p>
              ) : null}
              {trimmed && state && state.totalCount > items.length ? (
                <CommandItem
                  value="ver-todos"
                  onSelect={() => go(buildLinksListHref({ q: trimmed }))}
                >
                  <SearchIcon className="text-muted-foreground" />
                  <span>
                    Ver todos os {state.totalCount} resultados para “{trimmed}”
                  </span>
                </CommandItem>
              ) : null}
            </CommandGroup>

            <CommandSeparator className="my-1" />

            <CommandGroup heading="Navegação">
              <CommandItem value="nav:novo" onSelect={() => go("/links/new")}>
                <CirclePlusIcon className="text-muted-foreground" />
                <span>Novo link</span>
              </CommandItem>
              <CommandItem value="nav:links" onSelect={() => go("/links")}>
                <ListIcon className="text-muted-foreground" />
                <span>Ir para Links</span>
              </CommandItem>
              <CommandItem value="nav:tags" onSelect={() => go("/tags")}>
                <TagsIcon className="text-muted-foreground" />
                <span>Ir para Tags</span>
              </CommandItem>
              <CommandItem
                value="nav:dashboard"
                onSelect={() => go("/dashboard")}
              >
                <LayoutDashboardIcon className="text-muted-foreground" />
                <span>Ir para Dashboard</span>
              </CommandItem>
              <CommandItem
                value="nav:cliques"
                onSelect={() => go("/dashboard?aba=cliques")}
              >
                <MousePointerClickIcon className="text-muted-foreground" />
                <span>Ir para Cliques</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>

          <div className="flex items-center gap-4 border-t border-border bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> navegar
            </span>
            <span className="flex items-center gap-1">
              <Kbd>↵</Kbd> abrir
            </span>
            <span className="flex items-center gap-1">
              <Kbd>esc</Kbd> fechar
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

/** Caixa de busca universal: abre com Cmd + K (macOS) ou Ctrl + K em qualquer tela. */
export function SpotlightProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo(() => ({ open, setOpen }), [open]);

  return (
    <SpotlightContext.Provider value={value}>
      {children}
      <SpotlightDialog open={open} onOpenChange={setOpen} />
    </SpotlightContext.Provider>
  );
}

/** Botão no topo que abre a busca e mostra o atalho. */
export function SpotlightTrigger({ className }: { className?: string }) {
  const { setOpen } = useSpotlight();
  const isApple = useIsApplePlatform();

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => setOpen(true)}
      aria-label="Buscar links"
      aria-keyshortcuts={isApple ? "Meta+K" : "Control+K"}
      className={cn(
        "h-8 justify-start gap-2 px-2 text-muted-foreground sm:w-56 sm:px-3",
        className,
      )}
    >
      <SearchIcon className="size-4" />
      <span className="hidden flex-1 text-left font-normal sm:inline">
        Buscar links…
      </span>
      <CommandShortcut className="ml-0 hidden items-center gap-0.5 tracking-normal sm:flex">
        <Kbd>{isApple ? "⌘" : "Ctrl"}</Kbd>
        <Kbd>K</Kbd>
      </CommandShortcut>
    </Button>
  );
}
