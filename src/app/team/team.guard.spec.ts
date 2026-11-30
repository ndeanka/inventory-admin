import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { MembershipRole } from '../organizations/organization.model';
import { OrganizationService } from '../organizations/organization.service';
import { teamGuard } from './team.guard';

describe('teamGuard', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;
  let organizations: OrganizationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    organizations = TestBed.inject(OrganizationService);
  });

  function runWithRole(role: MembershipRole): boolean | UrlTree {
    organizations.selected.set({ id: 'org-1', name: 'Pharmacy', role });
    return TestBed.runInInjectionContext(() => teamGuard(route, state)) as boolean | UrlTree;
  }

  it('allows owners and managers', () => {
    expect(runWithRole('OWNER')).toBeTrue();
    expect(runWithRole('MANAGER')).toBeTrue();
  });

  it('redirects staff, pharmacists and viewers to the items page', () => {
    for (const role of ['STAFF', 'PHARMACIST', 'VIEWER'] as const) {
      const result = runWithRole(role);
      expect(result instanceof UrlTree)
        .withContext(role)
        .toBeTrue();
    }
  });
});
