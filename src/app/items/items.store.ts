import { computed, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Observable, Subject } from 'rxjs';
import { catchError, debounceTime, switchMap, tap } from 'rxjs/operators';
import { NotificationService } from '../core/services/notification.service';
import { apiErrorMessage } from './api-error';
import { CatalogQuery, CatalogSortColumn, SortDirection } from './catalog-query';
import { StockFilter } from './item-filters';
import { ItemApiService } from './item-api.service';
import { CreateInventoryItem, InventoryItem, UpdateInventoryItem } from './item.model';

interface ItemsState {
  items: InventoryItem[];
  total: number;
  loading: boolean;
  saving: boolean;
  error: string | null;
  searchQuery: string;
  stockFilter: StockFilter;
  minPrice: number | null;
  maxPrice: number | null;
  sortColumn: CatalogSortColumn | null;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class ItemsStore {
  private readonly api = inject(ItemApiService);
  private readonly notifications = inject(NotificationService);

  private readonly state = signal<ItemsState>({
    items: [],
    total: 0,
    loading: false,
    saving: false,
    error: null,
    searchQuery: '',
    stockFilter: 'all',
    minPrice: null,
    maxPrice: null,
    sortColumn: null,
    sortDirection: 'asc',
    page: 1,
    pageSize: 10,
  });

  private readonly searchSubject = new Subject<string>();
  private readonly reloadSubject = new Subject<void>();

  /** Rows on the current page, already filtered and sorted by the API. */
  readonly items = computed(() => this.state().items);
  readonly totalCount = computed(() => this.state().total);
  readonly loading = computed(() => this.state().loading);
  readonly saving = computed(() => this.state().saving);
  readonly error = computed(() => this.state().error);
  readonly searchQuery = computed(() => this.state().searchQuery);
  readonly stockFilter = computed(() => this.state().stockFilter);
  readonly minPrice = computed(() => this.state().minPrice);
  readonly maxPrice = computed(() => this.state().maxPrice);
  readonly sortColumn = computed(() => this.state().sortColumn);
  readonly sortDirection = computed(() => this.state().sortDirection);
  readonly pageSize = computed(() => this.state().pageSize);
  readonly page = computed(() => this.state().page);
  readonly currentPage = this.page;
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize())));
  readonly catalogQuery = computed<CatalogQuery>(() => ({
    searchQuery: this.searchQuery(),
    stockFilter: this.stockFilter(),
    minPrice: this.minPrice(),
    maxPrice: this.maxPrice(),
    sortColumn: this.sortColumn(),
    sortDirection: this.sortDirection(),
    page: this.page(),
    pageSize: this.pageSize(),
  }));

  readonly hasActiveFilters = computed(
    () =>
      this.searchQuery().trim().length > 0 ||
      this.stockFilter() !== 'all' ||
      this.minPrice() !== null ||
      this.maxPrice() !== null
  );

  constructor() {
    this.searchSubject.pipe(debounceTime(300), takeUntilDestroyed()).subscribe((query) => {
      this.updateState({ searchQuery: query, page: 1 });
      this.loadItems();
    });

    this.reloadSubject
      .pipe(
        switchMap(() =>
          this.api.list(this.catalogQuery()).pipe(
            catchError(() => {
              const message = 'Could not reach inventory-api. Is it running on :8080?';
              this.updateState({ error: message, loading: false });
              this.notifications.error(message);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((result) => {
        this.updateState({
          items: result.items,
          total: result.total,
          page: result.page,
          loading: false,
        });
      });
  }

  private updateState(partial: Partial<ItemsState>): void {
    this.state.update((state) => ({ ...state, ...partial }));
  }

  setSearchQuery(query: string): void {
    this.searchSubject.next(query);
  }

  applyQueryState(query: CatalogQuery): void {
    this.updateState({
      searchQuery: query.searchQuery,
      stockFilter: query.stockFilter,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      sortColumn: query.sortColumn,
      sortDirection: query.sortDirection,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  setStockFilter(stock: StockFilter): void {
    this.updateState({ stockFilter: stock, page: 1 });
    this.loadItems();
  }

  setMinPrice(raw: string): void {
    this.updateState({ minPrice: parsePriceBound(raw), page: 1 });
    this.loadItems();
  }

  setMaxPrice(raw: string): void {
    this.updateState({ maxPrice: parsePriceBound(raw), page: 1 });
    this.loadItems();
  }

  setPage(page: number): void {
    const next = Math.min(Math.max(1, Math.trunc(page)), this.totalPages());
    this.updateState({ page: next });
    this.loadItems();
  }

  setPageSize(pageSize: number): void {
    if (!Number.isFinite(pageSize) || pageSize < 1) {
      return;
    }
    this.updateState({ pageSize: Math.trunc(pageSize), page: 1 });
    this.loadItems();
  }

  setSort(column: CatalogSortColumn | null, direction: SortDirection = 'asc'): void {
    this.updateState({ sortColumn: column, sortDirection: direction });
    this.loadItems();
  }

  toggleSort(column: CatalogSortColumn): void {
    if (this.sortColumn() === column) {
      this.setSort(column, this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.setSort(column, 'asc');
    }
  }

  loadItems(): void {
    this.updateState({ loading: true, error: null });
    this.reloadSubject.next();
  }

  createItem(payload: CreateInventoryItem): Observable<InventoryItem> {
    this.updateState({ saving: true, error: null });
    return this.api.create(payload).pipe(
      tap((created) => {
        this.updateState({ saving: false, page: 1 });
        this.notifications.success(`Created ${created.sku}`);
        this.loadItems();
      }),
      catchError((err: { error?: { message?: string; details?: string[] }; status?: number }) => {
        const message = apiErrorMessage(err, `Create failed (${err.status ?? 'network'})`);
        this.updateState({ error: message, saving: false });
        this.notifications.error(message);
        return EMPTY;
      })
    );
  }

  updateItem(id: string, payload: UpdateInventoryItem): Observable<InventoryItem> {
    this.updateState({ saving: true, error: null });
    return this.api.update(id, payload).pipe(
      tap((updated) => {
        this.updateState({ saving: false });
        this.notifications.success(`Updated ${updated.sku}`);
        this.loadItems();
      }),
      catchError((err: { error?: { message?: string; details?: string[] }; status?: number }) => {
        const message = apiErrorMessage(err, 'Update failed');
        this.updateState({ error: message, saving: false });
        this.notifications.error(message);
        return EMPTY;
      })
    );
  }

  deleteItem(id: string): Observable<void> {
    return this.api.delete(id).pipe(
      tap(() => {
        this.notifications.success('Item deleted');
        this.loadItems();
      }),
      catchError(() => {
        const message = 'Delete failed';
        this.updateState({ error: message });
        this.notifications.error(message);
        return EMPTY;
      })
    );
  }

  clearError(): void {
    this.updateState({ error: null });
  }
}

function parsePriceBound(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}
