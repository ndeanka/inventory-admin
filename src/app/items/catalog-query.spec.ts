import { convertToParamMap } from '@angular/router';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query';

describe('catalog query', () => {
  it('reads a catalog URL and ignores unknown values', () => {
    const query = readCatalogQuery(
      convertToParamMap({
        q: 'bolt',
        stock: 'low',
        min: '1.5',
        max: 'nope',
        sort: 'name',
        dir: 'desc',
        page: '2',
        size: '5',
      })
    );

    expect(query).toEqual({
      searchQuery: 'bolt',
      stockFilter: 'low',
      minPrice: 1.5,
      maxPrice: null,
      sortColumn: 'name',
      sortDirection: 'desc',
      page: 2,
      pageSize: 5,
    });
  });

  it('omits default values when writing the URL', () => {
    const params = writeCatalogQuery({
      searchQuery: '',
      stockFilter: 'all',
      minPrice: null,
      maxPrice: 4,
      sortColumn: 'sku',
      sortDirection: 'asc',
      page: 1,
      pageSize: 10,
    });

    expect(params).toEqual({ max: 4, sort: 'sku' });
  });
});
