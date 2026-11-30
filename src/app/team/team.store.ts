import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { EMPTY, forkJoin, Observable } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { NotificationService } from '../core/services/notification.service';
import { apiErrorMessage } from '../items/api-error';
import { InvitationApiService } from '../invitations/invitation-api.service';
import { CreateInvitation, PendingInvitation } from '../invitations/invitation.model';
import { MemberApiService } from './member-api.service';
import { Member } from './team.model';

/** Members and pending invitations of the selected organization. */
@Injectable({ providedIn: 'root' })
export class TeamStore {
  private readonly memberApi = inject(MemberApiService);
  private readonly invitationApi = inject(InvitationApiService);
  private readonly notifications = inject(NotificationService);

  readonly members = signal<Member[]>([]);
  readonly pendingInvitations = signal<PendingInvitation[]>([]);
  readonly loading = signal(false);

  load(): void {
    this.loading.set(true);
    forkJoin({
      members: this.memberApi.list(),
      invitations: this.invitationApi.listPending(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ members, invitations }) => {
          this.members.set(members);
          this.pendingInvitations.set(invitations);
        },
        error: (err: HttpErrorResponse) =>
          this.notifications.error(apiErrorMessage(err, 'Could not load the team.')),
      });
  }

  /** Replaces any earlier pending invitation for the same email, as the server revokes it. */
  invite(request: CreateInvitation): Observable<PendingInvitation> {
    return this.invitationApi.create(request).pipe(
      tap((created) => {
        this.pendingInvitations.update((invitations) => [
          created,
          ...invitations.filter((invitation) => invitation.email !== created.email),
        ]);
        this.notifications.success(`Invitation sent to ${created.email}.`);
      }),
      catchError((err: HttpErrorResponse) => {
        this.notifications.error(apiErrorMessage(err, 'The invitation could not be sent.'));
        return EMPTY;
      })
    );
  }

  revoke(invitation: PendingInvitation): Observable<void> {
    return this.invitationApi.revoke(invitation.id).pipe(
      tap(() => {
        this.pendingInvitations.update((invitations) =>
          invitations.filter((pending) => pending.id !== invitation.id)
        );
        this.notifications.success(`Invitation for ${invitation.email} revoked.`);
      }),
      catchError((err: HttpErrorResponse) => {
        this.notifications.error(apiErrorMessage(err, 'The invitation could not be revoked.'));
        return EMPTY;
      })
    );
  }
}
