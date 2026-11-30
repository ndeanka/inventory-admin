import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { NotificationService } from '../core/services/notification.service';
import { OrganizationMembership } from './organization.model';
import {
  organizationHeaderInterceptor,
  ORGANIZATION_HEADER,
} from './organization-header.interceptor';
import { OrganizationService } from './organization.service';

const ME_URL = `${environment.inventoryApiBaseUrl}/api/v1/me`;
const CLINIC: OrganizationMembership = { id: 'org-clinic', name: 'Clinic', role: 'OWNER' };
const PHARMACY: OrganizationMembership = { id: 'org-pharmacy', name: 'Pharmacy', role: 'STAFF' };

describe('OrganizationService', () => {
  let service: OrganizationService;
  let httpMock: HttpTestingController;
  let notifications: NotificationService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrganizationService);
    httpMock = TestBed.inject(HttpTestingController);
    notifications = TestBed.inject(NotificationService);
  });

  afterEach(() => httpMock.verify());

  it('selects the remembered organization when the user still belongs to it', () => {
    localStorage.setItem('inventory.selectedOrganizationId', PHARMACY.id);

    let hasOrganization = false;
    service.refresh().subscribe((value) => (hasOrganization = value));
    httpMock.expectOne(ME_URL).flush({ organizations: [CLINIC, PHARMACY] });

    expect(hasOrganization).toBeTrue();
    expect(service.selected()).toEqual(PHARMACY);
  });

  it('falls back to the first organization when the remembered one is gone', () => {
    localStorage.setItem('inventory.selectedOrganizationId', 'org-removed');

    service.refresh().subscribe();
    httpMock.expectOne(ME_URL).flush({ organizations: [CLINIC] });

    expect(service.selected()).toEqual(CLINIC);
  });

  it('shows an error and selects nothing when the memberships cannot be loaded', () => {
    let hasOrganization = true;
    service.refresh().subscribe((value) => (hasOrganization = value));
    httpMock.expectOne(ME_URL).flush('down', { status: 503, statusText: 'Unavailable' });

    expect(hasOrganization).toBeFalse();
    expect(service.selected()).toBeNull();
    expect(notifications.notifications().at(-1)?.type).toBe('error');
  });

  it('loads memberships only once for ensureSelected', () => {
    service.ensureSelected().subscribe();
    httpMock.expectOne(ME_URL).flush({ organizations: [CLINIC] });

    service.ensureSelected().subscribe();
    httpMock.expectNone(ME_URL);
  });
});

describe('organizationHeaderInterceptor', () => {
  it('sends the selected organization to inventory-api only', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([organizationHeaderInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    TestBed.inject(OrganizationService).select(CLINIC);
    const http = TestBed.inject(HttpClient);
    const httpMock = TestBed.inject(HttpTestingController);

    http.get(`${environment.inventoryApiBaseUrl}/api/v1/items`).subscribe();
    http.get('https://elsewhere.example/data').subscribe();

    const apiRequest = httpMock.expectOne(`${environment.inventoryApiBaseUrl}/api/v1/items`);
    expect(apiRequest.request.headers.get(ORGANIZATION_HEADER)).toBe(CLINIC.id);
    const otherRequest = httpMock.expectOne('https://elsewhere.example/data');
    expect(otherRequest.request.headers.has(ORGANIZATION_HEADER)).toBeFalse();
    httpMock.verify();
  });
});
