import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { NotificationService } from '../core/services/notification.service';
import { OrganizationService } from './organization.service';

@Component({
  selector: 'app-no-organization',
  standalone: true,
  templateUrl: './no-organization.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoOrganizationComponent {
  private readonly auth = inject(AuthService);
  private readonly organizations = inject(OrganizationService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  retry(): void {
    this.organizations
      .refresh()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((hasOrganization) => {
        if (hasOrganization) {
          void this.router.navigateByUrl('/');
        } else {
          this.notifications.show('You still have no organization.', 'info');
        }
      });
  }

  signOut(): void {
    this.auth
      .logout({ logoutParams: { returnTo: window.location.origin } })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
