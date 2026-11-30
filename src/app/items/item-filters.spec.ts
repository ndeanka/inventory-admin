import { asStockFilter } from './item-filters';

describe('asStockFilter', () => {
  it('accepts the known stock filters and rejects anything else', () => {
    expect(asStockFilter('low')).toBe('low');
    expect(asStockFilter('plenty')).toBeNull();
  });
});
