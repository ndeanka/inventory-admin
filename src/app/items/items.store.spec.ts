import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NotificationService } from '../core/services/notification.service';
import { InventoryItem, ItemPage } from './item.model';
import { ItemsStore } from './items.store';

const base = 'http://localhost:8080/api/v1/items';

function item(overrides: Partial<InventoryItem> = {}): InventoryItem {
  return {
    id: '1',
    sku: 'SKU-1',
    name: 'Widget',
    quantityOnHand: 4,
    unitPrice: 12.5,
    version: 0,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function page(items: InventoryItem[], overrides: Partial<ItemPage> = {}): ItemPage {
  return { items, page: 1, size: 10, total: items.length, ...overrides };
}

describe('ItemsStore', () => {
  let store: ItemsStore;
  let http: HttpTestingController;
  let notifications: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(ItemsStore);
    http = TestBed.inject(HttpTestingController);
    notifications = TestBed.inject(NotificationService);
    notifications.clear();
  });

  afterEach(() => {
    http.verify();
  });

  function expectList(): TestRequest {
    return http.expectOne((request) => request.method === 'GET' && request.url === base);
  }

  function loadWith(result: ItemPage): void {
    store.loadItems();
    expectList().flush(result);
  }

  it('loads a page and clears the loading flag', () => {
    store.loadItems();
    expect(store.loading()).toBe(true);

    const request = expectList();
    expect(request.request.params.keys()).toEqual([]);
    request.flush(page([item()], { total: 31 }));

    expect(store.loading()).toBe(false);
    expect(store.items()).toEqual([item()]);
    expect(store.totalCount()).toBe(31);
    expect(store.totalPages()).toBe(4);
    expect(store.error()).toBeNull();
  });

  it('records a load failure and notifies the user', () => {
    store.loadItems();
    expectList().flush('down', { status: 0, statusText: 'Unknown Error' });

    expect(store.loading()).toBe(false);
    expect(store.error()).toContain('inventory-api');
    expect(notifications.notifications()[0]?.type).toBe('error');
  });

  it('sends the catalog query to the API', () => {
    store.applyQueryState({
      searchQuery: 'bolt',
      stockFilter: 'low',
      minPrice: 1,
      maxPrice: 9.5,
      sortColumn: 'unitPrice',
      sortDirection: 'desc',
      page: 2,
      pageSize: 5,
    });
    store.loadItems();

    const params = expectList().request.params;
    expect(params.get('q')).toBe('bolt');
    expect(params.get('stock')).toBe('low');
    expect(params.get('min')).toBe('1');
    expect(params.get('max')).toBe('9.5');
    expect(params.get('sort')).toBe('unitPrice');
    expect(params.get('dir')).toBe('desc');
    expect(params.get('page')).toBe('2');
    expect(params.get('size')).toBe('5');
  });

  it('takes the page number the API settled on', () => {
    store.applyQueryState({ ...store.catalogQuery(), page: 9 });
    store.loadItems();
    expectList().flush(page([item()], { page: 2, total: 12 }));

    expect(store.currentPage()).toBe(2);
    expect(store.totalPages()).toBe(2);
  });

  it('reloads from the first page after a create and notifies on success', () => {
    loadWith(page([item({ id: '1', sku: 'OLD' })], { page: 1, total: 11 }));
    store.setPage(2);
    expectList().flush(page([item({ id: '9', sku: 'LAST' })], { page: 2, total: 11 }));

    const payload = { sku: 'NEW', name: 'New item', quantityOnHand: 1, unitPrice: 3 };
    let emitted = false;
    store.createItem(payload).subscribe(() => {
      emitted = true;
    });

    const request = http.expectOne(base);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush(item({ id: '2', ...payload }));

    expect(emitted).toBe(true);
    expect(store.saving()).toBe(false);
    expect(store.currentPage()).toBe(1);
    expect(notifications.notifications()[0]?.message).toBe('Created NEW');

    const reload = expectList();
    expect(reload.request.params.has('page')).toBe(false);
    reload.flush(page([item({ id: '2', ...payload })], { total: 12 }));
    expect(store.items()[0]?.sku).toBe('NEW');
  });

  it('keeps the form path quiet when create fails', () => {
    let emitted = false;
    store.createItem({ sku: 'X', name: 'X', quantityOnHand: 0, unitPrice: 0 }).subscribe(() => {
      emitted = true;
    });

    http
      .expectOne(base)
      .flush({ message: 'SKU already exists' }, { status: 409, statusText: 'Conflict' });

    expect(emitted).toBe(false);
    expect(store.items()).toEqual([]);
    expect(store.error()).toBe('SKU already exists');
    expect(store.saving()).toBe(false);
  });

  it('shows API field details when validation fails', () => {
    store.createItem({ sku: 'X', name: 'X', quantityOnHand: 1.5, unitPrice: 1 }).subscribe();

    http.expectOne(base).flush(
      {
        message: 'Validation failed',
        details: ['quantityOnHand: must be a whole number'],
      },
      { status: 400, statusText: 'Bad Request' }
    );

    expect(store.error()).toBe('quantityOnHand: must be a whole number');
    expect(notifications.notifications()[0]?.message).toBe(
      'quantityOnHand: must be a whole number'
    );
  });

  it('reloads the current page after an update', () => {
    loadWith(page([item()]));

    const payload = {
      sku: 'SKU-1',
      name: 'Renamed',
      quantityOnHand: 8,
      unitPrice: 12.5,
      version: 0,
    };
    store.updateItem('1', payload).subscribe();
    const request = http.expectOne(`${base}/1`);
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual(payload);
    request.flush(item({ name: 'Renamed', quantityOnHand: 8 }));

    expectList().flush(page([item({ name: 'Renamed', quantityOnHand: 8 })]));
    expect(store.items()[0]?.name).toBe('Renamed');
    expect(store.items()[0]?.quantityOnHand).toBe(8);
  });

  it('reloads after a delete', () => {
    loadWith(page([item(), item({ id: '2', sku: 'SKU-2' })]));

    store.deleteItem('1').subscribe();
    const request = http.expectOne(`${base}/1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);

    expectList().flush(page([item({ id: '2', sku: 'SKU-2' })]));
    expect(store.items().map((row) => row.id)).toEqual(['2']);
    expect(notifications.notifications().at(-1)?.message).toBe('Item deleted');
  });

  it('asks the API to sort and flips the direction on the same column', () => {
    loadWith(page([]));

    store.toggleSort('unitPrice');
    let params = expectList().request.params;
    expect(params.get('sort')).toBe('unitPrice');
    expect(params.has('dir')).toBe(false);

    store.toggleSort('unitPrice');
    params = expectList().request.params;
    expect(params.get('dir')).toBe('desc');
    expect(store.sortDirection()).toBe('desc');

    store.setSort('sku', 'asc');
    params = expectList().request.params;
    expect(params.get('sort')).toBe('sku');

    store.setSort(null);
    params = expectList().request.params;
    expect(params.has('sort')).toBe(false);
    expect(store.sortColumn()).toBeNull();
  });

  it('searches after the debounce and returns to the first page', fakeAsync(() => {
    loadWith(page([], { total: 30 }));
    store.setPage(3);
    expectList().flush(page([], { page: 3, total: 30 }));

    store.setSearchQuery('anc');
    tick(299);
    http.expectNone((request) => request.url === base);
    tick(1);

    const params = expectList().request.params;
    expect(params.get('q')).toBe('anc');
    expect(params.has('page')).toBe(false);
    expect(store.currentPage()).toBe(1);
  }));

  it('requests another page and keeps it inside the page count', () => {
    loadWith(page([item()], { total: 30 }));

    store.setPage(99);
    const request = expectList();
    expect(request.request.params.get('page')).toBe('3');
    request.flush(page([item()], { page: 3, total: 30 }));
    expect(store.currentPage()).toBe(3);
  });

  it('filters by stock and price and returns to page one', () => {
    loadWith(page([item()], { total: 30 }));
    store.setPage(2);
    expectList().flush(page([item()], { page: 2, total: 30 }));

    store.setStockFilter('low');
    expectList().flush(page([item()], { total: 4 }));
    store.setMinPrice('5');
    const params = expectList().request.params;

    expect(params.get('stock')).toBe('low');
    expect(params.get('min')).toBe('5');
    expect(params.has('page')).toBe(false);
    expect(store.currentPage()).toBe(1);
    expect(store.hasActiveFilters()).toBe(true);
  });

  it('ignores a stale response when a newer query is already in flight', () => {
    store.loadItems();
    store.setStockFilter('out');
    const [stale, fresh] = http.match((request) => request.url === base);

    expect(stale?.cancelled).toBe(true);
    expect(fresh?.request.params.get('stock')).toBe('out');
    fresh?.flush(page([item({ sku: 'OUT' })]));
    expect(store.items()[0]?.sku).toBe('OUT');
  });
});
