import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AcceptedInvitation, CreateInvitation, PendingInvitation } from './invitation.model';

@Injectable({ providedIn: 'root' })
export class InvitationApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.inventoryApiBaseUrl}/api/v1/invitations`;

  accept(token: string): Observable<AcceptedInvitation> {
    return this.http.post<AcceptedInvitation>(`${this.base}/accept`, { token });
  }

  listPending(): Observable<PendingInvitation[]> {
    return this.http.get<PendingInvitation[]>(this.base);
  }

  create(request: CreateInvitation): Observable<PendingInvitation> {
    return this.http.post<PendingInvitation>(this.base, request);
  }

  revoke(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
