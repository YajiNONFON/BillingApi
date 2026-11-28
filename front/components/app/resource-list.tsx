"use client";

import { ChevronDown, Loader2, MoreVertical, Plus, Search, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "./page-header";
import { EmptyState, ErrorState, ListSkeleton } from "./states";
import { useOnline } from "@/lib/hooks/use-online";
import { cn } from "@/lib/utils";

export interface RowAction {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  danger?: boolean;
  hidden?: boolean;
  separatorBefore?: boolean;
}

export function RowMenu({ actions }: { actions: RowAction[] }) {
  const visible = actions.filter((a) => !a.hidden);
  if (visible.length === 0) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Actions"
        onClick={(e) => e.stopPropagation()}
        className="grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
      >
        <MoreVertical className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        {visible.map((a) => (
          <div key={a.label}>
            {a.separatorBefore && <DropdownMenuSeparator />}
            <DropdownMenuItem variant={a.danger ? "destructive" : "default"} onClick={a.onClick}>
              {a.icon && <a.icon />} {a.label}
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Carte de ligne : visuel à gauche, texte au centre, valeur/état à droite. */
export function ItemCard({
  leading, title, subtitle, meta, trailing, actions, onClick, className,
}: {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  trailing?: React.ReactNode;
  actions?: RowAction[];
  onClick?: () => void;
  className?: string;
}) {
  return (
    <div
      onClick={onClick}
      role={onClick ? "link" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
      className={cn(
        "surface rounded-2xl p-3.5 transition-all sm:p-4",
        onClick && "cursor-pointer hover:-translate-y-px hover:border-primary/40 active:bg-accent/60",
        className,
      )}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {leading}
        <div className="min-w-0 flex-1">
          <div className="line-clamp-2 font-medium sm:truncate">{title}</div>
          {subtitle && <div className="truncate text-sm text-muted-foreground">{subtitle}</div>}
        </div>
        {meta && <div className="hidden items-center gap-4 text-sm text-muted-foreground sm:flex">{meta}</div>}
        {trailing && <div className="hidden shrink-0 text-right sm:block">{trailing}</div>}
        {actions && <RowMenu actions={actions} />}
      </div>
      {(meta || trailing) && (
        <div className="mt-3 flex items-end justify-between gap-3 border-t pt-3 sm:hidden">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">{meta}</div>
          {trailing && <div className="shrink-0 text-right">{trailing}</div>}
        </div>
      )}
    </div>
  );
}

export interface ResourceListProps<T> {
  title: string;
  description?: string;
  newLabel?: string;
  onNew?: () => void;
  items: T[];
  total: number;
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  error?: unknown;
  refetch: () => void;
  page: number;
  limit: number;
  onPage: (page: number) => void;
  search?: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: { value: string; label: string }[];
  /** Masque l'onglet « Tous » (quand un filtre est toujours actif). */
  hideAllFilter?: boolean;
  filter?: string;
  onFilter?: (value: string) => void;
  empty: { icon: LucideIcon; title: string; description?: string };
  getKey: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
  header?: React.ReactNode;
  /** Remplace la liste par défaut (grille, tableau, chronologie…). */
  renderList?: (items: T[]) => React.ReactNode;
}

export function ResourceList<T>(props: ResourceListProps<T>) {
  const online = useOnline();
  const {
    title, description, newLabel, onNew, items, total, isLoading, isFetching, isError, refetch,
    page, limit, onPage, search, onSearch, searchPlaceholder, filters, hideAllFilter, filter, onFilter,
    empty, getKey, renderItem, header, renderList,
  } = props;
  const filtering = Boolean(search) || (Boolean(filter) && !hideAllFilter);

  return (
    <>
      {title && <PageHeader
        title={title}
        description={description}
        actions={
          newLabel && onNew ? (
            <Button onClick={onNew} disabled={!online} title={online ? undefined : "Indisponible hors ligne"}>
              <Plus className="size-4" aria-hidden /> <span className="hidden sm:inline">{newLabel}</span>
              <span className="sm:hidden">Nouveau</span>
            </Button>
          ) : null
        }
      />}
      {header}

      {(onSearch || filters) && (
        <div className="mb-4 space-y-3">
          {onSearch && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                value={search ?? ""}
                onChange={(e) => onSearch(e.target.value)}
                placeholder={searchPlaceholder ?? "Rechercher…"}
                className="h-11 rounded-xl bg-card pl-9"
                aria-label="Rechercher"
              />
              {isFetching && !isLoading && <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden />}
            </div>
          )}
          {filters && onFilter && (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Filtrer par statut">
              {(hideAllFilter ? filters : [{ value: "", label: "Tous" }, ...filters]).map((f) => (
                <button
                  key={f.value || "all"}
                  role="tab"
                  aria-selected={(filter ?? "") === f.value}
                  onClick={() => onFilter(f.value)}
                  className={cn(
                    "h-9 shrink-0 rounded-full border px-4 text-sm font-medium shadow-xs transition-colors",
                    (filter ?? "") === f.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:bg-muted",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {isLoading ? (
        <ListSkeleton />
      ) : isError ? (
        <ErrorState onRetry={refetch} message={!online ? "Vous êtes hors ligne et ces données n’ont pas encore été enregistrées." : undefined} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={empty.icon}
          title={filtering ? "Aucun résultat" : empty.title}
          description={filtering ? "Essayez avec d’autres mots-clés ou retirez le filtre." : empty.description}
          action={
            !filtering && newLabel && onNew ? (
              <Button onClick={onNew} disabled={!online}><Plus className="size-4" aria-hidden /> {newLabel}</Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {renderList ? renderList(items) : (
            <ul className={cn("space-y-2.5", isFetching && "opacity-70 transition-opacity")}>
              {items.map((item) => (
                <li key={getKey(item)}>{renderItem(item)}</li>
              ))}
            </ul>
          )}
          {items.length < total && (
            <div className="mt-5 flex flex-col items-center gap-2">
              <p className="text-sm text-muted-foreground tabular">{items.length} sur {total}</p>
              <Button variant="outline" className="min-w-40" disabled={isFetching} onClick={() => onPage(page + 1)}>
                {isFetching ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
                Voir plus
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
