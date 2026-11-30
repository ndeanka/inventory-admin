import { MembershipRole } from '../organizations/organization.model';

/** GET /api/v1/members */
export interface Member {
  userId: string;
  email: string | null;
  role: MembershipRole;
  status: 'ACTIVE' | 'SUSPENDED';
  joinedAt: string;
}
