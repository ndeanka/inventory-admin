import { InventoryItem } from './item.model';

export type StockFilter = 'all' | 'in' | 'low' | 'out';

const STOCK_FILTERS: readonly StockFilter[] = ['all', 'in', 'low', 'out'];

export function asStockFilter(value: string): StockFilter | null {
  return STOCK_FILTERS.find((stock) => stock === value) ?? null;
}

/** Quantity above zero and at or below this count is low stock. */
export const LOW_STOCK_MAX = 5;

export type StockTone = 'out' | 'low' | 'in';

export function stockTone(quantity: number): StockTone {
  if (quantity <= 0) {
    return 'out';
  }
  if (quantity <= LOW_STOCK_MAX) {
    return 'low';
  }
  return 'in';
}

export interface ItemFilterCriteria {
  query: string;
  stock: StockFilter;
  minPrice: number | null;
  maxPrice: number | null;
}

export function filterItems(items: InventoryItem[], criteria: ItemFilterCriteria): InventoryItem[] {
  const query = criteria.query.trim().toLowerCase();

  return items.filter((item) => {
    if (
      query &&
      !item.sku.toLowerCase().includes(query) &&
      !item.name.toLowerCase().includes(query)
    ) {
      return false;
    }
    if (!matchesStock(item, criteria.stock)) {
      return false;
    }
    if (criteria.minPrice !== null && item.unitPrice < criteria.minPrice) {
      return false;
    }
    if (criteria.maxPrice !== null && item.unitPrice > criteria.maxPrice) {
      return false;
    }
    return true;
  });
}

export function sortItems(
  items: InventoryItem[],
  column: keyof InventoryItem | null,
  direction: 'asc' | 'desc'
): InventoryItem[] {
  if (!column) {
    return items;
  }

  return [...items].sort((a, b) => {
    const aVal = a[column];
    const bVal = b[column];
    if (aVal < bVal) {
      return direction === 'asc' ? -1 : 1;
    }
    if (aVal > bVal) {
      return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
}

function matchesStock(item: InventoryItem, stock: StockFilter): boolean {
  switch (stock) {
    case 'in':
      return item.quantityOnHand > 0;
    case 'out':
      return item.quantityOnHand === 0;
    case 'low':
      return item.quantityOnHand > 0 && item.quantityOnHand <= LOW_STOCK_MAX;
    default:
      return true;
  }
}
