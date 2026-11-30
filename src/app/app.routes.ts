import { Routes } from '@angular/router';
import { authGuardFn } from '@auth0/auth0-angular';
import { AcceptInvitationComponent } from './invitations/accept-invitation.component';
import { ItemsPageComponent } from './items/items-page.component';
import { NoOrganizationComponent } from './organizations/no-organization.component';
import { organizationGuard } from './organizations/organization.guard';
import { teamGuard } from './team/team.guard';

export const routes: Routes = [
  { path: 'accept-invitation', component: AcceptInvitationComponent, canActivate: [authGuardFn] },
  { path: 'no-organization', component: NoOrganizationComponent, canActivate: [authGuardFn] },
  {
    path: '',
    component: ItemsPageComponent,
    canActivate: [authGuardFn, organizationGuard],
  },
  {
    path: 'team',
    loadComponent: () =>
      import('./team/team-page.component').then((module) => module.TeamPageComponent),
    canActivate: [authGuardFn, organizationGuard, teamGuard],
  },
  { path: '**', redirectTo: '' },
];
