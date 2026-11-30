import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AcceptedInvitation } from './invitation.model';

@Injectable({ providedIn: 'root' })
export class InvitationApiService {
  private readonly http = inject(HttpClient);
  private readonly acceptUrl = `${environment.inventoryApiBaseUrl}/api/v1/invitations/accept`;

  accept(token: string): Observable<AcceptedInvitation> {
    return this.http.post<AcceptedInvitation>(this.acceptUrl, { token });
  }
}
