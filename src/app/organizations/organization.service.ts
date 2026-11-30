import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { NotificationService } from '../core/services/notification.service';
import { MeResponse, OrganizationMembership } from './organization.model';

const SELECTED_ORGANIZATION_KEY = 'inventory.selectedOrganizationId';

/** Holds the signed-in user's organizations and the one that API calls act in. */
@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private readonly http = inject(HttpClient);
  private readonly notifications = inject(NotificationService);
  private readonly meUrl = `${environment.inventoryApiBaseUrl}/api/v1/me`;

  /** `null` until the first load, so guards can tell "not loaded" from "no organizations". */
  readonly organizations = signal<OrganizationMembership[] | null>(null);
  readonly selected = signal<OrganizationMembership | null>(null);
  readonly selectedId = computed(() => this.selected()?.id ?? null);

  ensureSelected(): Observable<boolean> {
    return this.organizations() === null ? this.refresh() : of(this.selected() !== null);
  }

  /** Reloads memberships. Resolves to whether an organization is selected. */
  refresh(): Observable<boolean> {
    return this.http.get<MeResponse>(this.meUrl).pipe(
      tap((me) => this.apply(me.organizations)),
      map(() => this.selected() !== null),
      catchError(() => {
        this.notifications.error('Could not load your organizations. Try again.');
        this.apply([]);
        return of(false);
      })
    );
  }

  select(organization: OrganizationMembership): void {
    this.selected.set(organization);
    localStorage.setItem(SELECTED_ORGANIZATION_KEY, organization.id);
  }

  private apply(organizations: OrganizationMembership[]): void {
    this.organizations.set(organizations);
    const remembered = localStorage.getItem(SELECTED_ORGANIZATION_KEY);
    const chosen =
      organizations.find((organization) => organization.id === remembered) ?? organizations[0];
    this.selected.set(chosen ?? null);
  }
}
