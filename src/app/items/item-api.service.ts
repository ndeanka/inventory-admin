import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CatalogQuery, writeCatalogQuery } from './catalog-query';
import { CreateInventoryItem, InventoryItem, ItemPage, UpdateInventoryItem } from './item.model';

@Injectable({ providedIn: 'root' })
export class ItemApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.inventoryApiBaseUrl}/api/v1/items`;

  list(query: CatalogQuery): Observable<ItemPage> {
    return this.http.get<ItemPage>(this.base, { params: writeCatalogQuery(query) });
  }

  create(payload: CreateInventoryItem): Observable<InventoryItem> {
    return this.http.post<InventoryItem>(this.base, payload);
  }

  update(id: string, payload: UpdateInventoryItem): Observable<InventoryItem> {
    return this.http.patch<InventoryItem>(`${this.base}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
