import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { OrganizationSwitcherComponent } from '../../organizations/organization-switcher.component';
import { OrganizationService } from '../../organizations/organization.service';
import { canManageTeam } from '../../team/team-access';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, OrganizationSwitcherComponent],
  templateUrl: './top-bar.component.html',
  styleUrl: './top-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBarComponent {
  readonly organizations = inject(OrganizationService);
  readonly canManageTeam = computed(() => canManageTeam(this.organizations.selected()?.role));
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  signOut(): void {
    this.auth
      .logout({ logoutParams: { returnTo: window.location.origin } })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
