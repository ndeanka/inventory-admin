import { ParamMap, Params } from '@angular/router';
import { StockFilter } from './item-filters';
import { InventoryItem } from './item.model';

const SORT_COLUMNS = ['sku', 'name', 'quantityOnHand', 'unitPrice'] as const;
const PAGE_SIZES = [5, 10, 25];

export type CatalogSortColumn = (typeof SORT_COLUMNS)[number];
export type SortDirection = 'asc' | 'desc';

export interface CatalogQuery {
  searchQuery: string;
  stockFilter: StockFilter;
  minPrice: number | null;
  maxPrice: number | null;
  sortColumn: keyof InventoryItem | null;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;
}

export function readCatalogQuery(params: ParamMap): CatalogQuery {
  const sort = params.get('sort');
  const stock = params.get('stock');
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('size'));

  return {
    searchQuery: params.get('q') ?? '',
    stockFilter: stock === 'in' || stock === 'low' || stock === 'out' ? stock : 'all',
    minPrice: readPrice(params.get('min')),
    maxPrice: readPrice(params.get('max')),
    sortColumn: asSortColumn(sort),
    sortDirection: params.get('dir') === 'desc' ? 'desc' : 'asc',
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : 10,
  };
}

export function writeCatalogQuery(query: CatalogQuery): Params {
  const params: Params = {};
  if (query.searchQuery) {
    params['q'] = query.searchQuery;
  }
  if (query.stockFilter !== 'all') {
    params['stock'] = query.stockFilter;
  }
  if (query.minPrice !== null) {
    params['min'] = query.minPrice;
  }
  if (query.maxPrice !== null) {
    params['max'] = query.maxPrice;
  }
  if (query.sortColumn) {
    params['sort'] = query.sortColumn;
    if (query.sortDirection === 'desc') {
      params['dir'] = 'desc';
    }
  }
  if (query.page > 1) {
    params['page'] = query.page;
  }
  if (query.pageSize !== 10) {
    params['size'] = query.pageSize;
  }
  return params;
}

function readPrice(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') {
    return null;
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}

export function asSortColumn(value: string | null): CatalogSortColumn | null {
  if (value === null) {
    return null;
  }
  return SORT_COLUMNS.find((column) => column === value) ?? null;
}
