import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OrganizationService } from './organization.service';

/** Shows the organization name, or a picker when the user belongs to several. */
@Component({
  selector: 'app-organization-switcher',
  standalone: true,
  templateUrl: './organization-switcher.component.html',
  styleUrl: './organization-switcher.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganizationSwitcherComponent {
  readonly organizations = inject(OrganizationService);
  private readonly router = inject(Router);

  switchTo(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    const organization = this.organizations.organizations()?.find((item) => item.id === id);
    if (!organization) {
      return;
    }
    this.organizations.select(organization);
    void this.router.navigateByUrl('/');
  }
}
