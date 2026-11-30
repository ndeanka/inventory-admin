import { InventoryItem } from './item.model';
import { asStockFilter, filterItems, sortItems, stockTone } from './item-filters';

function item(overrides: Partial<InventoryItem>): InventoryItem {
  return {
    id: '1',
    sku: 'SKU-1',
    name: 'Widget',
    quantityOnHand: 4,
    unitPrice: 10,
    version: 1,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

const catalog = [
  item({ id: '1', sku: 'A', name: 'Anchor', quantityOnHand: 0, unitPrice: 2 }),
  item({ id: '2', sku: 'B', name: 'Bolt', quantityOnHand: 3, unitPrice: 9 }),
  item({ id: '3', sku: 'C', name: 'Cable', quantityOnHand: 12, unitPrice: 4 }),
];

describe('asStockFilter', () => {
  it('accepts the known stock filters and rejects anything else', () => {
    expect(asStockFilter('low')).toBe('low');
    expect(asStockFilter('plenty')).toBeNull();
  });
});

describe('stockTone', () => {
  it('marks empty, low, and healthy quantities', () => {
    expect(stockTone(0)).toBe('out');
    expect(stockTone(5)).toBe('low');
    expect(stockTone(6)).toBe('in');
  });
});

describe('filterItems', () => {
  it('keeps low stock and drops empty and healthy rows', () => {
    const result = filterItems(catalog, {
      query: '',
      stock: 'low',
      minPrice: null,
      maxPrice: null,
    });

    expect(result.map((row) => row.sku)).toEqual(['B']);
  });

  it('applies search, stock, and price together', () => {
    const result = filterItems(catalog, {
      query: 'c',
      stock: 'in',
      minPrice: 3,
      maxPrice: 5,
    });

    expect(result.map((row) => row.sku)).toEqual(['C']);
  });
});

describe('sortItems', () => {
  it('sorts by price descending', () => {
    expect(sortItems(catalog, 'unitPrice', 'desc').map((row) => row.sku)).toEqual(['B', 'C', 'A']);
  });
});
