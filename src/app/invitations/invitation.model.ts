import { MembershipRole } from '../organizations/organization.model';

/** POST /api/v1/invitations/accept */
export interface AcceptedInvitation {
  organizationId: string;
  role: MembershipRole;
}

/** GET /api/v1/invitations: pending invitations only. */
export interface PendingInvitation {
  id: string;
  email: string;
  role: MembershipRole;
  expiresAt: string;
}

/** POST /api/v1/invitations */
export interface CreateInvitation {
  email: string;
  role: MembershipRole;
}
