import { Routes } from '@angular/router';
import { authGuardFn } from '@auth0/auth0-angular';
import { AcceptInvitationComponent } from './invitations/accept-invitation.component';
import { ItemsPageComponent } from './items/items-page.component';
import { NoOrganizationComponent } from './organizations/no-organization.component';
import { organizationGuard } from './organizations/organization.guard';

export const routes: Routes = [
  { path: 'accept-invitation', component: AcceptInvitationComponent, canActivate: [authGuardFn] },
  { path: 'no-organization', component: NoOrganizationComponent, canActivate: [authGuardFn] },
  {
    path: '',
    component: ItemsPageComponent,
    canActivate: [authGuardFn, organizationGuard],
  },
  { path: '**', redirectTo: '' },
];
