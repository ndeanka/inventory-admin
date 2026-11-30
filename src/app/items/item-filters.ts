export type StockFilter = 'all' | 'in' | 'low' | 'out';

const STOCK_FILTERS: readonly StockFilter[] = ['all', 'in', 'low', 'out'];

export function asStockFilter(value: string): StockFilter | null {
  return STOCK_FILTERS.find((stock) => stock === value) ?? null;
}
