import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { OrganizationService } from '../organizations/organization.service';
import { canManageTeam } from './team-access';

export const teamGuard: CanActivateFn = (): boolean | UrlTree =>
  canManageTeam(inject(OrganizationService).selected()?.role) ||
  inject(Router).createUrlTree(['/']);
