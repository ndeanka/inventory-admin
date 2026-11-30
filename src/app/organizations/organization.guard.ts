import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { map, Observable } from 'rxjs';
import { OrganizationService } from './organization.service';

/** Lets a signed-in user with an organization through; everyone else lands on the no-organization page. */
export const organizationGuard: CanActivateFn = (): Observable<boolean | UrlTree> => {
  const organizations = inject(OrganizationService);
  const router = inject(Router);
  return organizations
    .ensureSelected()
    .pipe(map((hasOrganization) => hasOrganization || router.createUrlTree(['/no-organization'])));
};
