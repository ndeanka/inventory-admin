import { asSortColumn, CatalogSortColumn, SortDirection } from './catalog-query';

export interface SortChoice {
  column: CatalogSortColumn;
  direction: SortDirection;
}

export interface SortOption {
  value: string;
  label: string;
}

export const SORT_OPTIONS: readonly SortOption[] = [
  { value: 'sku:asc', label: 'SKU A–Z' },
  { value: 'sku:desc', label: 'SKU Z–A' },
  { value: 'name:asc', label: 'Name A–Z' },
  { value: 'name:desc', label: 'Name Z–A' },
  { value: 'quantityOnHand:asc', label: 'Quantity low–high' },
  { value: 'quantityOnHand:desc', label: 'Quantity high–low' },
  { value: 'unitPrice:asc', label: 'Price low–high' },
  { value: 'unitPrice:desc', label: 'Price high–low' },
];

export function parseSortChoice(value: string): SortChoice | null {
  const separator = value.indexOf(':');
  if (separator <= 0) {
    return null;
  }
  const column = asSortColumn(value.slice(0, separator));
  const direction = asSortDirection(value.slice(separator + 1));
  if (!column || !direction) {
    return null;
  }
  return { column, direction };
}

export function formatSortChoice(column: string | null, direction: SortDirection): string {
  const sortColumn = asSortColumn(column);
  if (!sortColumn) {
    return '';
  }
  return `${sortColumn}:${direction}`;
}

function asSortDirection(value: string): SortDirection | null {
  if (value === 'asc' || value === 'desc') {
    return value;
  }
  return null;
}
