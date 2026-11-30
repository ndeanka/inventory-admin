export type MembershipRole = 'OWNER' | 'MANAGER' | 'PHARMACIST' | 'STAFF' | 'VIEWER';

export interface OrganizationMembership {
  id: string;
  name: string;
  role: MembershipRole;
}

/** GET /api/v1/me. Empty until the user accepts an invitation. */
export interface MeResponse {
  organizations: OrganizationMembership[];
}
