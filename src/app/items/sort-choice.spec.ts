import { formatSortChoice, parseSortChoice } from './sort-choice';

describe('sort choice', () => {
  it('reads a column and direction', () => {
    expect(parseSortChoice('unitPrice:desc')).toEqual({
      column: 'unitPrice',
      direction: 'desc',
    });
  });

  it('rejects an unknown choice', () => {
    expect(parseSortChoice('')).toBeNull();
    expect(parseSortChoice('createdAt:asc')).toBeNull();
    expect(parseSortChoice('sku:sideways')).toBeNull();
  });

  it('formats the active catalog sort', () => {
    expect(formatSortChoice('name', 'asc')).toBe('name:asc');
    expect(formatSortChoice(null, 'asc')).toBe('');
    expect(formatSortChoice('id', 'desc')).toBe('');
  });
});
