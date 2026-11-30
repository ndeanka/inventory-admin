import { effect, inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query';
import { ItemsStore } from './items.store';

/** Keeps the address bar and the catalog store on the same query. */
@Injectable({ providedIn: 'root' })
export class CatalogUrlSync {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(ItemsStore);

  connect(): string {
    const initial = readCatalogQuery(this.route.snapshot.queryParamMap);
    this.store.applyQueryState(initial);
    let written = JSON.stringify(writeCatalogQuery(initial));

    effect(() => {
      const params = writeCatalogQuery(this.store.catalogQuery());
      const serialized = JSON.stringify(params);
      if (serialized === written) {
        return;
      }
      written = serialized;
      void this.router.navigate([], { queryParams: params, replaceUrl: true });
    });

    return initial.searchQuery;
  }
}
