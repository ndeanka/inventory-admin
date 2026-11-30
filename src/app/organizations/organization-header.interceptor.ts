import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { OrganizationService } from './organization.service';

export const ORGANIZATION_HEADER = 'X-Organization-Id';

/** Adds the selected organization to every inventory-api call. */
export const organizationHeaderInterceptor: HttpInterceptorFn = (req, next) => {
  const organizationId = inject(OrganizationService).selectedId();
  if (organizationId === null || !req.url.startsWith(environment.inventoryApiBaseUrl)) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { [ORGANIZATION_HEADER]: organizationId } }));
};
