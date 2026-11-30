import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { NotificationService } from '../core/services/notification.service';
import { PendingInvitation } from '../invitations/invitation.model';
import { Member } from './team.model';
import { TeamStore } from './team.store';

const BASE = environment.inventoryApiBaseUrl;

const owner: Member = {
  userId: 'user-1',
  email: 'owner@pharmacy.test',
  role: 'OWNER',
  status: 'ACTIVE',
  joinedAt: '2026-11-01T10:00:00Z',
};

const invitation: PendingInvitation = {
  id: 'inv-1',
  email: 'ana@pharmacy.test',
  role: 'STAFF',
  expiresAt: '2026-12-07T10:00:00Z',
};

describe('TeamStore', () => {
  let store: TeamStore;
  let http: HttpTestingController;
  let notifications: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(TeamStore);
    http = TestBed.inject(HttpTestingController);
    notifications = TestBed.inject(NotificationService);
  });

  afterEach(() => http.verify());

  it('loads members and pending invitations together', () => {
    store.load();
    http.expectOne(`${BASE}/api/v1/members`).flush([owner]);
    http.expectOne(`${BASE}/api/v1/invitations`).flush([invitation]);

    expect(store.members()).toEqual([owner]);
    expect(store.pendingInvitations()).toEqual([invitation]);
    expect(store.loading()).toBeFalse();
  });

  it('replaces an earlier pending invitation for the same email', () => {
    store.pendingInvitations.set([invitation]);
    const reinvited: PendingInvitation = { ...invitation, id: 'inv-2' };

    store.invite({ email: invitation.email, role: 'MANAGER' }).subscribe();
    http.expectOne(`${BASE}/api/v1/invitations`).flush(reinvited);

    expect(store.pendingInvitations()).toEqual([reinvited]);
    expect(notifications.notifications()).toContain(
      jasmine.objectContaining({
        type: 'success',
        message: `Invitation sent to ${invitation.email}.`,
      })
    );
  });

  it('keeps the list and shows the server reason when inviting fails', () => {
    store.pendingInvitations.set([invitation]);

    store.invite({ email: 'new@pharmacy.test', role: 'STAFF' }).subscribe();
    http
      .expectOne(`${BASE}/api/v1/invitations`)
      .flush(
        { message: 'Invitation email is not configured' },
        { status: 503, statusText: 'Service Unavailable' }
      );

    expect(store.pendingInvitations()).toEqual([invitation]);
    expect(notifications.notifications()).toContain(
      jasmine.objectContaining({ type: 'error', message: 'Invitation email is not configured' })
    );
  });

  it('removes a revoked invitation from the list', () => {
    store.pendingInvitations.set([invitation]);

    store.revoke(invitation).subscribe();
    http.expectOne(`${BASE}/api/v1/invitations/${invitation.id}`).flush(null);

    expect(store.pendingInvitations()).toEqual([]);
  });
});
