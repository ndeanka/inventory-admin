import { MembershipRole } from '../organizations/organization.model';

/** POST /api/v1/invitations/accept */
export interface AcceptedInvitation {
  organizationId: string;
  role: MembershipRole;
}
