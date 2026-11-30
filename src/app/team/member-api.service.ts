import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Member } from './team.model';

@Injectable({ providedIn: 'root' })
export class MemberApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.inventoryApiBaseUrl}/api/v1/members`;

  list(): Observable<Member[]> {
    return this.http.get<Member[]>(this.url);
  }
}
