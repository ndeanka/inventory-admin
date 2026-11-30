import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { apiErrorMessage } from '../items/api-error';
import { NotificationService } from '../core/services/notification.service';
import { OrganizationService } from '../organizations/organization.service';
import { InvitationApiService } from './invitation-api.service';

@Component({
  selector: 'app-accept-invitation',
  standalone: true,
  templateUrl: './accept-invitation.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AcceptInvitationComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly invitations = inject(InvitationApiService);
  private readonly organizations = inject(OrganizationService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly token = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('token') ?? '')),
    { initialValue: '' }
  );
  readonly submitting = signal(false);
  readonly canAccept = computed(() => this.token().length > 0 && !this.submitting());

  accept(): void {
    if (!this.canAccept()) {
      return;
    }
    this.submitting.set(true);
    this.invitations
      .accept(this.token())
      .pipe(
        switchMap(() => this.organizations.refresh()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (hasOrganization) => {
          this.notifications.success('Welcome. Your invitation is accepted.');
          void this.router.navigateByUrl(hasOrganization ? '/' : '/no-organization');
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.notifications.error(apiErrorMessage(err, 'This invitation could not be accepted.'));
        },
      });
  }
}
